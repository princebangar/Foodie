import mongoose from 'mongoose';

const ObjectId = mongoose.Schema.Types.ObjectId;

/** Money taken from a partner's payout: cancellation charges, bad-food deductions, promotion plans. */
const partnerChargeSchema = new mongoose.Schema(
    {
        partnerType: { type: String, enum: ['RESTAURANT', 'DELIVERY_PARTNER'], required: true },
        partnerId: { type: ObjectId, required: true },
        orderId: { type: ObjectId, ref: 'FoodOrder', default: null },
        kind: {
            type: String,
            enum: ['late_cancel', 'food_quality', 'rider_cancel', 'rider_no_show', 'promotion', 'other'],
            required: true
        },
        amount: { type: Number, required: true, min: 0 },
        note: { type: String, default: '', trim: true, maxlength: 500 },
        status: { type: String, enum: ['applied', 'waived'], default: 'applied' },
        createdBy: { type: String, default: 'SYSTEM' }
    },
    { collection: 'food_partner_charges', timestamps: true }
);
partnerChargeSchema.index({ partnerType: 1, partnerId: 1, status: 1, createdAt: -1 });
// An order is charged once per partner and reason, however often the request is repeated.
partnerChargeSchema.index(
    { orderId: 1, partnerId: 1, kind: 1 },
    { unique: true, partialFilterExpression: { orderId: { $type: 'objectId' } } }
);
export const FoodPartnerCharge = mongoose.model('FoodPartnerCharge', partnerChargeSchema);

/** A restaurant's own offer, waiting for admin. Approval creates the FoodOffer customers see. */
const offerRequestSchema = new mongoose.Schema(
    {
        restaurantId: { type: ObjectId, ref: 'FoodRestaurant', required: true, index: true },
        couponCode: { type: String, required: true, trim: true, uppercase: true },
        restaurantPercent: { type: Number, required: true, min: 1, max: 100 },
        maxDiscount: { type: Number, default: null, min: 0 },
        minOrderValue: { type: Number, default: null, min: 0 },
        startDate: { type: Date, default: null },
        endDate: { type: Date, default: null },
        status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
        customerPercent: { type: Number, default: null },
        rejectionReason: { type: String, default: '' },
        offerId: { type: ObjectId, ref: 'FoodOffer', default: null }
    },
    { collection: 'food_restaurant_offer_requests', timestamps: true }
);
export const FoodRestaurantOfferRequest = mongoose.model('FoodRestaurantOfferRequest', offerRequestSchema);

const promotionSchema = new mongoose.Schema(
    {
        restaurantId: { type: ObjectId, ref: 'FoodRestaurant', required: true, index: true },
        planId: { type: String, required: true },
        planName: { type: String, default: '' },
        days: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true, min: 0 },
        startAt: { type: Date, required: true },
        endAt: { type: Date, required: true },
        status: { type: String, enum: ['active', 'stopped'], default: 'active' }
    },
    { collection: 'food_restaurant_promotions', timestamps: true }
);
promotionSchema.index({ status: 1, endAt: 1 });
export const FoodRestaurantPromotion = mongoose.model('FoodRestaurantPromotion', promotionSchema);

const giftCardSchema = new mongoose.Schema(
    {
        code: { type: String, required: true, unique: true },
        amount: { type: Number, required: true, min: 1 },
        buyerId: { type: ObjectId, ref: 'FoodUser', required: true, index: true },
        recipientName: { type: String, default: '', trim: true, maxlength: 80 },
        message: { type: String, default: '', trim: true, maxlength: 250 },
        status: { type: String, enum: ['active', 'claimed'], default: 'active' },
        claimedBy: { type: ObjectId, ref: 'FoodUser', default: null },
        claimedAt: { type: Date, default: null },
        expiresAt: { type: Date, required: true }
    },
    { collection: 'food_gift_cards', timestamps: true }
);
export const FoodGiftCard = mongoose.model('FoodGiftCard', giftCardSchema);
