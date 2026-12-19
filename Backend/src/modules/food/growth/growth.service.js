import crypto from 'crypto';
import mongoose from 'mongoose';
import { ValidationError, NotFoundError } from '../../../core/auth/errors.js';
import { logger } from '../../../utils/logger.js';
import { config } from '../../../config/env.js';
import { getAppConfig } from '../admin/services/appConfig.service.js';
import { FoodOffer } from '../admin/models/offer.model.js';
import { FoodUserWallet } from '../user/models/userWallet.model.js';
import { FoodUser } from '../../../core/users/user.model.js';
import { FoodOrder } from '../orders/models/order.model.js';
import { invalidateCache } from '../../../middleware/cache.js';
import {
    FoodPartnerCharge,
    FoodRestaurantOfferRequest,
    FoodRestaurantPromotion,
    FoodGiftCard
} from './growth.models.js';

const oid = (v, label = 'id') => {
    if (!mongoose.Types.ObjectId.isValid(String(v || ''))) throw new ValidationError(`Invalid ${label}`);
    return new mongoose.Types.ObjectId(String(v));
};
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// ---------------------------------------------------------------- partner charges

export async function addPartnerCharge({ partnerType, partnerId, orderId = null, kind, amount, note = '', createdBy = 'SYSTEM' }) {
    const value = round2(amount);
    if (!(value > 0)) return null;
    try {
        return await FoodPartnerCharge.create({
            partnerType,
            partnerId: oid(partnerId, 'partner'),
            orderId: orderId ? oid(orderId, 'order') : null,
            kind,
            amount: value,
            note,
            createdBy
        });
    } catch (err) {
        if (err?.code === 11000) return null; // already charged for this order
        throw err;
    }
}

/** Total of applied charges per partner: Map(partnerId -> amount). */
export async function sumPartnerChargesFor(partnerType, partnerIds) {
    const rows = await FoodPartnerCharge.aggregate([
        { $match: { partnerType, status: 'applied', partnerId: { $in: partnerIds.map((x) => oid(x)) } } },
        { $group: { _id: '$partnerId', total: { $sum: '$amount' } } }
    ]);
    return new Map(rows.map((r) => [String(r._id), round2(r.total)]));
}

export const sumPartnerCharges = async (partnerType, partnerId) =>
    (await sumPartnerChargesFor(partnerType, [partnerId])).get(String(partnerId)) || 0;

export const listPartnerCharges = (partnerType, partnerId, limit = 50) =>
    FoodPartnerCharge.find({ partnerType, partnerId: oid(partnerId) }).sort({ createdAt: -1 }).limit(limit).lean();

/** Restaurant cancelled an order it had accepted, after the free minutes (Admin > Partner Onboarding & Rules). */
export async function chargeRestaurantLateCancel(order) {
    try {
        const { restaurantCancellation: rule } = await getAppConfig('partner_rules');
        if (!rule || rule.enabled === false || !order?.acceptedAt) return null;
        const minutes = (Date.now() - new Date(order.acceptedAt).getTime()) / 60000;
        if (minutes <= (Number(rule.freeWindowMinutes) || 0)) return null;
        const base = Number(order.pricing?.baseSubtotal || order.pricing?.subtotal || 0);
        const amount = Math.max(Number(rule.minCharge) || 0, (base * (Number(rule.chargeValue) || 0)) / 100);
        return await addPartnerCharge({
            partnerType: 'RESTAURANT',
            partnerId: order.restaurantId,
            orderId: order._id,
            kind: 'late_cancel',
            amount,
            note: `Cancelled ${Math.round(minutes)} min after accepting`
        });
    } catch (err) {
        logger.error(`Restaurant cancel charge failed for ${order?._id}: ${err?.message || err}`);
        return null;
    }
}

/** Delivery partner gave up an order they had accepted. */
export async function chargeRiderCancel(orderId, deliveryPartnerId) {
    try {
        const { deliveryCancellation: rule } = await getAppConfig('partner_rules');
        if (!rule || rule.enabled === false) return null;
        return await addPartnerCharge({
            partnerType: 'DELIVERY_PARTNER',
            partnerId: deliveryPartnerId,
            orderId,
            kind: 'rider_cancel',
            amount: rule.chargeAmount,
            note: 'Cancelled after accepting the order'
        });
    } catch (err) {
        logger.error(`Rider cancel charge failed for ${orderId}: ${err?.message || err}`);
        return null;
    }
}

/** Admin deduction after checking proof. Amount defaults to the rule (food quality % / no-show). */
export async function adminAddCharge(body = {}) {
    const key = String(body.orderId || '').trim();
    const order = await FoodOrder.findOne(mongoose.Types.ObjectId.isValid(key) ? { _id: key } : { order_id: key })
        .select('restaurantId dispatch.deliveryPartnerId pricing')
        .lean();
    if (!order) throw new NotFoundError('Order not found');
    const rules = await getAppConfig('partner_rules');
    const isRider = ['rider_no_show', 'rider_cancel'].includes(body.kind);
    if (!isRider && !['food_quality', 'other'].includes(body.kind)) throw new ValidationError('Invalid charge type');
    const base = Number(order.pricing?.baseSubtotal || order.pricing?.subtotal || 0);
    const defaults = {
        food_quality: (base * (Number(rules.restaurantCancellation?.foodQualityDeductionPercent) || 0)) / 100,
        rider_no_show: Number(rules.deliveryCancellation?.noShowChargeAmount) || 0,
        rider_cancel: Number(rules.deliveryCancellation?.chargeAmount) || 0
    };
    const amount = Number(body.amount) > 0 ? Number(body.amount) : defaults[body.kind] || 0;
    if (!(amount > 0)) throw new ValidationError('Enter an amount');
    const partnerId = isRider ? order.dispatch?.deliveryPartnerId : order.restaurantId;
    if (!partnerId) throw new ValidationError('This order has no delivery partner');
    const charge = await addPartnerCharge({
        partnerType: isRider ? 'DELIVERY_PARTNER' : 'RESTAURANT',
        partnerId,
        orderId: order._id,
        kind: body.kind,
        amount,
        note: String(body.note || ''),
        createdBy: 'ADMIN'
    });
    if (!charge) throw new ValidationError('This order was already charged for this reason');
    return charge;
}

export async function adminListCharges(query = {}) {
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 100);
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const filter = {};
    if (['RESTAURANT', 'DELIVERY_PARTNER'].includes(query.partnerType)) filter.partnerType = query.partnerType;
    const [rows, total] = await Promise.all([
        FoodPartnerCharge.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)
            .populate({ path: 'orderId', select: 'order_id' }).lean(),
        FoodPartnerCharge.countDocuments(filter)
    ]);
    const ids = (t) => rows.filter((r) => r.partnerType === t).map((r) => r.partnerId);
    const [rests, riders] = await Promise.all([
        mongoose.model('FoodRestaurant').find({ _id: { $in: ids('RESTAURANT') } }).select('restaurantName ownerPhone').lean(),
        mongoose.model('FoodDeliveryPartner').find({ _id: { $in: ids('DELIVERY_PARTNER') } }).select('name phone').lean()
    ]);
    const names = new Map([
        ...rests.map((r) => [String(r._id), { name: r.restaurantName, phone: r.ownerPhone }]),
        ...riders.map((r) => [String(r._id), { name: r.name, phone: r.phone }])
    ]);
    return {
        items: rows.map((r) => ({
            ...r,
            orderNo: r.orderId?.order_id || (r.orderId?._id ? String(r.orderId._id) : ''),
            partner: names.get(String(r.partnerId)) || null
        })),
        pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    };
}

export async function adminSetChargeStatus(id, status) {
    if (!['applied', 'waived'].includes(status)) throw new ValidationError('Invalid status');
    const doc = await FoodPartnerCharge.findByIdAndUpdate(oid(id), { $set: { status } }, { new: true }).lean();
    if (!doc) throw new NotFoundError('Charge not found');
    return doc;
}

// ---------------------------------------------------------------- pickup code (restaurant -> delivery partner)

/** 4-digit code of one order, shown to the restaurant and typed in by the rider at pickup. Derived, not stored. */
export function pickupCodeFor(orderId) {
    const h = crypto.createHmac('sha256', String(config.jwtAccessSecret)).update(`pickup:${orderId}`).digest();
    return String(1000 + (h.readUInt32BE(0) % 9000));
}

// ---------------------------------------------------------------- restaurant offers

export async function createOfferRequest(restaurantId, body = {}) {
    const cfg = await getAppConfig('promotions_config');
    if (cfg.offerRequestsEnabled === false) throw new ValidationError('Restaurant offers are turned off right now');
    const couponCode = String(body.couponCode || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{4,15}$/.test(couponCode)) throw new ValidationError('Coupon code must be 4-15 letters or digits');
    const restaurantPercent = Number(body.percent);
    if (!(restaurantPercent >= 1 && restaurantPercent <= 100)) throw new ValidationError('Discount must be between 1% and 100%');
    const num = (v) => (Number(v) > 0 ? Number(v) : null);
    const days = Number(body.validDays);
    const endDate = days > 0 ? new Date(Date.now() + Math.min(days, 365) * 86400000) : null;
    const [taken, waiting] = await Promise.all([
        FoodOffer.exists({ couponCode }),
        FoodRestaurantOfferRequest.exists({ couponCode, status: 'pending' })
    ]);
    if (taken || waiting) throw new ValidationError('This coupon code is already used, please choose another');
    return FoodRestaurantOfferRequest.create({
        restaurantId: oid(restaurantId, 'restaurant'),
        couponCode,
        restaurantPercent,
        maxDiscount: num(body.maxDiscount),
        minOrderValue: num(body.minOrderValue),
        endDate
    });
}

export const listMyOfferRequests = (restaurantId) =>
    FoodRestaurantOfferRequest.find({ restaurantId: oid(restaurantId) })
        .sort({ createdAt: -1 })
        .limit(50)
        .populate({ path: 'offerId', select: 'status usedCount' })
        .lean();

/** Restaurant pauses / resumes its live offer, or withdraws a waiting one. */
export async function setMyOfferStatus(restaurantId, id, action) {
    const doc = await FoodRestaurantOfferRequest.findOne({ _id: oid(id), restaurantId: oid(restaurantId) });
    if (!doc) throw new NotFoundError('Offer not found');
    if (doc.status === 'pending' && action === 'delete') {
        await doc.deleteOne();
        return { deleted: true };
    }
    if (doc.status !== 'approved' || !doc.offerId) throw new ValidationError('This offer is not live');
    if (!['pause', 'resume'].includes(action)) throw new ValidationError('Invalid action');
    const status = action === 'pause' ? 'paused' : 'active';
    await FoodOffer.updateOne({ _id: doc.offerId }, { $set: { status } });
    await invalidateCache('offers:*');
    return { status };
}

export const adminListOfferRequests = (query = {}) =>
    FoodRestaurantOfferRequest.find(['pending', 'approved', 'rejected'].includes(query.status) ? { status: query.status } : {})
        .sort({ createdAt: -1 })
        .limit(200)
        .populate({ path: 'restaurantId', select: 'restaurantName ownerPhone' })
        .lean();

/**
 * Admin approves with the % the customer sees. The restaurant always gives what it offered
 * (restaurantPercent); the difference, up or down, is the platform's.
 */
export async function adminReviewOfferRequest(id, body = {}) {
    const doc = await FoodRestaurantOfferRequest.findOne({ _id: oid(id), status: 'pending' });
    if (!doc) throw new NotFoundError('Offer request not found or already reviewed');
    if (body.action === 'reject') {
        doc.status = 'rejected';
        doc.rejectionReason = String(body.reason || '').trim();
        await doc.save();
        return doc;
    }
    const customerPercent = Number(body.customerPercent ?? doc.restaurantPercent);
    if (!(customerPercent >= 1 && customerPercent <= 100)) throw new ValidationError('Customer discount must be between 1% and 100%');
    if (await FoodOffer.exists({ couponCode: doc.couponCode })) throw new ValidationError('Coupon code already exists');
    const offer = await FoodOffer.create({
        couponCode: doc.couponCode,
        discountType: 'percentage',
        discountValue: customerPercent,
        // the cap moves with the percentage, so the customer's offer keeps its proportions
        maxDiscount: doc.maxDiscount ? Math.round((doc.maxDiscount * customerPercent) / doc.restaurantPercent) : null,
        minOrderValue: doc.minOrderValue,
        restaurantScope: 'selected',
        restaurantId: doc.restaurantId,
        endDate: doc.endDate || undefined,
        status: 'active',
        restaurantFunded: { percent: doc.restaurantPercent, maxDiscount: doc.maxDiscount }
    });
    doc.status = 'approved';
    doc.customerPercent = customerPercent;
    doc.offerId = offer._id;
    await doc.save();
    await invalidateCache('offers:*');
    return doc;
}

/** What the restaurant itself gives on an order placed with its own offer. */
export function restaurantOfferShare(offer, baseSubtotal) {
    const pct = Number(offer?.restaurantFunded?.percent) || 0;
    if (!(pct > 0)) return 0;
    const raw = (Number(baseSubtotal) || 0) * (pct / 100);
    const cap = Number(offer.restaurantFunded.maxDiscount) || 0;
    return Math.max(0, Math.floor(cap > 0 ? Math.min(raw, cap) : raw));
}

// ---------------------------------------------------------------- promotions

export async function activePromotedRestaurantIds() {
    const cfg = await getAppConfig('promotions_config');
    if (cfg.enabled === false) return [];
    const now = new Date();
    const rows = await FoodRestaurantPromotion.find({ status: 'active', startAt: { $lte: now }, endAt: { $gt: now } })
        .sort({ startAt: 1 })
        .select('restaurantId')
        .lean();
    return [...new Set(rows.map((r) => String(r.restaurantId)))];
}

export async function getMyPromotions(restaurantId) {
    const { getRestaurantFinance } = await import('../restaurant/services/restaurantFinance.service.js');
    const [cfg, history, finance] = await Promise.all([
        getAppConfig('promotions_config'),
        FoodRestaurantPromotion.find({ restaurantId: oid(restaurantId) }).sort({ createdAt: -1 }).limit(30).lean(),
        getRestaurantFinance(restaurantId)
    ]);
    const now = Date.now();
    return {
        enabled: cfg.enabled !== false,
        plans: (cfg.plans || []).filter((p) => p && p.enabled !== false && Number(p.days) > 0),
        balance: round2(finance?.currentCycle?.estimatedPayout),
        active: history.find((p) => p.status === 'active' && new Date(p.endAt).getTime() > now) || null,
        history
    };
}

const buying = new Set();

/** The plan price is taken from the restaurant's payout balance. A running plan is extended. */
export async function buyPromotion(restaurantId, planId) {
    const key = String(restaurantId);
    if (buying.has(key)) throw new ValidationError('Please wait, your request is being processed');
    buying.add(key);
    try {
        const info = await getMyPromotions(restaurantId);
        if (!info.enabled) throw new ValidationError('Promotions are turned off right now');
        const plan = info.plans.find((p) => String(p.id) === String(planId));
        if (!plan) throw new ValidationError('Plan not found');
        const price = round2(plan.price);
        if (price > info.balance) {
            throw new ValidationError(`Your payout balance is ₹${info.balance}. ₹${price} is needed for this plan.`);
        }
        const startAt = info.active ? new Date(info.active.endAt) : new Date();
        const endAt = new Date(startAt.getTime() + Number(plan.days) * 86400000);
        const charge = await addPartnerCharge({
            partnerType: 'RESTAURANT',
            partnerId: restaurantId,
            kind: 'promotion',
            amount: price,
            note: `Promotion: ${plan.name}`,
            createdBy: 'RESTAURANT'
        });
        try {
            const promo = await FoodRestaurantPromotion.create({
                restaurantId: oid(restaurantId),
                planId: String(plan.id),
                planName: plan.name,
                days: Number(plan.days),
                price,
                startAt,
                endAt
            });
            await invalidateCache('restaurants:*');
            await invalidateCache('offers:*');
            return promo;
        } catch (err) {
            if (charge) await FoodPartnerCharge.deleteOne({ _id: charge._id });
            throw err;
        }
    } finally {
        buying.delete(key);
    }
}

export const adminListPromotions = () =>
    FoodRestaurantPromotion.find().sort({ createdAt: -1 }).limit(200)
        .populate({ path: 'restaurantId', select: 'restaurantName ownerPhone' }).lean();

export async function adminStopPromotion(id) {
    const doc = await FoodRestaurantPromotion.findByIdAndUpdate(oid(id), { $set: { status: 'stopped' } }, { new: true }).lean();
    if (!doc) throw new NotFoundError('Promotion not found');
    await invalidateCache('restaurants:*');
    return doc;
}

// ---------------------------------------------------------------- gift cards & rewards

/** One atomic step, so two taps at the same time cannot spend the same money. */
async function debitWallet(userId, amount, description, metadata, extra = {}) {
    const res = await FoodUserWallet.updateOne(
        { userId: oid(userId), balance: { $gte: amount }, ...(extra.filter || {}) },
        {
            $inc: { balance: -amount, ...(extra.inc || {}) },
            $push: { transactions: { $each: [{ type: 'deduction', amount, description, metadata }], $position: 0 } }
        }
    );
    return res.modifiedCount === 1;
}

async function creditWallet(userId, amount, description, metadata) {
    await FoodUserWallet.updateOne(
        { userId: oid(userId) },
        {
            $inc: { balance: amount },
            $push: { transactions: { $each: [{ type: 'addition', amount, description, metadata }], $position: 0 } }
        },
        { upsert: true }
    );
}

const giftConfig = async () => {
    const { giftCards } = await getAppConfig('user_app_cms');
    if (!giftCards || giftCards.enabled === false) throw new ValidationError('Gift cards are turned off right now');
    return giftCards;
};

export async function getGiftHome(userId) {
    const cfg = await giftConfig();
    const id = oid(userId);
    const [wallet, bought, claimed] = await Promise.all([
        FoodUserWallet.findOne({ userId: id }).select('balance referralEarnings rewardsTransferred').lean(),
        FoodGiftCard.find({ buyerId: id }).sort({ createdAt: -1 }).limit(50).lean(),
        FoodGiftCard.find({ claimedBy: id }).sort({ claimedAt: -1 }).limit(50).select('amount claimedAt message').lean()
    ]);
    const balance = round2(wallet?.balance);
    const rewards = round2(wallet?.referralEarnings);
    const transferred = round2(wallet?.rewardsTransferred);
    const limit = Number(cfg.maxRewardTransfer) || 0;
    return {
        amounts: cfg.amounts || [],
        balance,
        rewards,
        transferLimit: limit,
        transferable: Math.max(0, Math.floor(Math.min(limit - transferred, rewards - transferred, balance))),
        bought,
        claimed
    };
}

export async function buyGiftCard(userId, body = {}) {
    const cfg = await giftConfig();
    const amount = Number(body.amount);
    if (!(cfg.amounts || []).map(Number).includes(amount)) throw new ValidationError('Choose one of the gift card amounts');
    if (!(await debitWallet(userId, amount, 'Gift card purchase', { source: 'gift_card_buy' }))) {
        throw new ValidationError('Not enough wallet balance. Add money to your wallet first.');
    }
    const days = Number(cfg.validityDays) || 365;
    try {
        return await FoodGiftCard.create({
            code: `GIFT${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
            amount,
            buyerId: oid(userId),
            recipientName: String(body.recipientName || '').slice(0, 80),
            message: String(body.message || '').slice(0, 250),
            expiresAt: new Date(Date.now() + days * 86400000)
        });
    } catch (err) {
        await creditWallet(userId, amount, 'Gift card purchase reversed', { source: 'gift_card_reversal' });
        throw err;
    }
}

export async function claimGiftCard(userId, codeRaw) {
    await giftConfig();
    const code = String(codeRaw || '').replace(/[\s-]/g, '').toUpperCase();
    if (!code) throw new ValidationError('Enter the gift card code');
    const card = await FoodGiftCard.findOneAndUpdate(
        { code, status: 'active', expiresAt: { $gt: new Date() } },
        { $set: { status: 'claimed', claimedBy: oid(userId), claimedAt: new Date() } },
        { new: true }
    );
    if (!card) throw new ValidationError('This code is not valid, has expired or was already claimed');
    try {
        await creditWallet(userId, card.amount, 'Gift card claimed', { source: 'gift_card_claim', giftCardId: card._id });
    } catch (err) {
        await FoodGiftCard.updateOne({ _id: card._id }, { $set: { status: 'active', claimedBy: null, claimedAt: null } });
        throw err;
    }
    return { amount: card.amount, message: card.message };
}

/** Send rewards to another customer; admin's limit is the most one customer can ever send. */
export async function transferRewards(userId, body = {}) {
    const cfg = await giftConfig();
    const limit = Number(cfg.maxRewardTransfer) || 0;
    const amount = Math.floor(Number(body.amount));
    if (!(amount > 0)) throw new ValidationError('Enter an amount');
    if (amount > limit) throw new ValidationError(`You can transfer only ₹${limit} from your rewards`);
    const phone = String(body.phone || '').replace(/\D/g, '').slice(-15);
    if (phone.length < 8) throw new ValidationError('Enter a valid phone number');
    const to = await FoodUser.findOne({ phone, role: 'USER', isActive: { $ne: false } }).select('_id name').lean();
    if (!to) throw new ValidationError('No Foodie customer found with this number');
    if (String(to._id) === String(userId)) throw new ValidationError('You cannot transfer to yourself');
    const after = { $add: [{ $ifNull: ['$rewardsTransferred', 0] }, amount] };
    const ok = await debitWallet(
        userId,
        amount,
        `Rewards sent to ${to.name || phone}`,
        { source: 'reward_transfer', toUserId: to._id },
        {
            inc: { rewardsTransferred: amount },
            filter: { $expr: { $and: [{ $lte: [after, limit] }, { $lte: [after, { $ifNull: ['$referralEarnings', 0] }] }] } }
        }
    );
    if (!ok) throw new ValidationError(`Not enough rewards, or your ₹${limit} transfer limit is already used`);
    await creditWallet(to._id, amount, 'Rewards received', { source: 'reward_transfer', fromUserId: userId });
    return { amount, to: to.name || phone };
}
