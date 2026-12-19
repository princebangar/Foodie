import express from 'express';
import { sendResponse } from '../../../utils/response.js';
import * as g from './growth.service.js';
import { createFeedbackExperience } from '../admin/controllers/feedbackExperience.controller.js';
import { FoodUser } from '../../../core/users/user.model.js';
import { FoodRestaurant } from '../restaurant/models/restaurant.model.js';
import { FoodDeliveryPartner } from '../delivery/models/deliveryPartner.model.js';
import { ValidationError } from '../../../core/auth/errors.js';
import { getAppConfig } from '../admin/services/appConfig.service.js';
import { invalidateCache } from '../../../middleware/cache.js';

const h = (fn, message = 'OK') => async (req, res, next) => {
    try {
        return sendResponse(res, 200, message, await fn(req));
    } catch (err) {
        return next(err);
    }
};
const me = (req) => req.user?.userId;

// ----- Customer (mounted under /food/user, role USER) -----
export const userGrowthRoutes = express.Router();
userGrowthRoutes.get('/gift-cards', h((req) => g.getGiftHome(me(req))));
userGrowthRoutes.post('/gift-cards/buy', h((req) => g.buyGiftCard(me(req), req.body), 'Gift card ready'));
userGrowthRoutes.post('/gift-cards/claim', h((req) => g.claimGiftCard(me(req), req.body?.code), 'Gift card claimed'));
userGrowthRoutes.post('/rewards/transfer', h((req) => g.transferRewards(me(req), req.body), 'Rewards sent'));
// "Send feedback" and the app rating; admin reads both in Customer Report > Feedback Experience
userGrowthRoutes.post('/feedback', (req, res) => {
    req.body = { rating: Number(req.body?.rating), comment: String(req.body?.comment || '').slice(0, 1000), module: 'user' };
    return createFeedbackExperience(req, res);
});
const prefsOf = (u) => ({
    orders: u?.notificationPrefs?.orders !== false,
    offers: u?.notificationPrefs?.offers !== false
});
userGrowthRoutes.get('/notification-settings', h(async (req) => prefsOf(await FoodUser.findById(me(req)).select('notificationPrefs').lean())));
userGrowthRoutes.patch('/notification-settings', h(async (req) => {
    const set = {};
    for (const k of ['orders', 'offers']) if (typeof req.body?.[k] === 'boolean') set[`notificationPrefs.${k}`] = req.body[k];
    if (!Object.keys(set).length) throw new ValidationError('Nothing to update');
    return prefsOf(await FoodUser.findByIdAndUpdate(me(req), { $set: set }, { new: true }).select('notificationPrefs').lean());
}, 'Saved'));

// ----- Restaurant (role RESTAURANT, approved) -----
export const restaurantGrowthRoutes = express.Router();
restaurantGrowthRoutes.get('/offers', h((req) => g.listMyOfferRequests(me(req))));
restaurantGrowthRoutes.post('/offers', h((req) => g.createOfferRequest(me(req), req.body), 'Offer sent for approval'));
restaurantGrowthRoutes.patch('/offers/:id', h((req) => g.setMyOfferStatus(me(req), req.params.id, req.body?.action), 'Updated'));
restaurantGrowthRoutes.get('/promotions', h((req) => g.getMyPromotions(me(req))));
restaurantGrowthRoutes.post('/promotions', h((req) => g.buyPromotion(me(req), req.body?.planId), 'Promotion started'));
restaurantGrowthRoutes.get('/charges', h((req) => g.listPartnerCharges('RESTAURANT', me(req))));
restaurantGrowthRoutes.get('/packaging', h(async (req) => {
    const [cfg, r] = await Promise.all([
        getAppConfig('partner_rules'),
        FoodRestaurant.findById(me(req)).select('packagingCharge').lean()
    ]);
    return {
        enabled: cfg.packagingCharges?.enabled !== false,
        maxAmount: Number(cfg.packagingCharges?.maxAmount) || 0,
        amount: Number(r?.packagingCharge) || 0
    };
}));
restaurantGrowthRoutes.patch('/packaging', h(async (req) => {
    const { packagingCharges: cfg } = await getAppConfig('partner_rules');
    if (cfg?.enabled === false) throw new ValidationError('Packaging charges are turned off by admin');
    const amount = Math.round(Number(req.body?.amount));
    const max = Number(cfg?.maxAmount) || 0;
    if (!(amount >= 0) || amount > max) throw new ValidationError(`Packaging charge must be between ₹0 and ₹${max}`);
    await FoodRestaurant.updateOne({ _id: me(req) }, { $set: { packagingCharge: amount } });
    await invalidateCache('restaurants:*');
    return { amount };
}, 'Saved'));

// ----- Admin -----
export const adminGrowthRoutes = express.Router();
adminGrowthRoutes.get('/charges', h((req) => g.adminListCharges(req.query)));
adminGrowthRoutes.post('/charges', h((req) => g.adminAddCharge(req.body), 'Charge added'));
adminGrowthRoutes.patch('/charges/:id', h((req) => g.adminSetChargeStatus(req.params.id, req.body?.status), 'Updated'));
adminGrowthRoutes.get('/offer-requests', h((req) => g.adminListOfferRequests(req.query)));
adminGrowthRoutes.post('/offer-requests/:id/review', h((req) => g.adminReviewOfferRequest(req.params.id, req.body), 'Reviewed'));
adminGrowthRoutes.get('/promotions', h(() => g.adminListPromotions()));
adminGrowthRoutes.post('/promotions/:id/stop', h((req) => g.adminStopPromotion(req.params.id), 'Stopped'));
// Owner Aadhaar and bank proof are select:false on the model, so only this admin call returns them
adminGrowthRoutes.get('/restaurant-documents/:id', h((req) =>
    FoodRestaurant.findById(req.params.id)
        .select('+ownerAadhaarNumber +ownerAadhaarImage +bankProofImage')
        .lean()
        .then((r) => r && {
            frontPhoto: r.frontPhoto || '',
            otherPhotos: r.onboardingPhotos || [],
            ownerAadhaarNumber: r.ownerAadhaarNumber || '',
            ownerAadhaarImage: r.ownerAadhaarImage || '',
            bankProofImage: r.bankProofImage || '',
            dineInRequested: !!r.dineInRequested,
            gps: r.location?.coordinates || null
        })
));
adminGrowthRoutes.get('/delivery-documents/:id', h((req) =>
    FoodDeliveryPartner.findById(req.params.id)
        .select('alternatePhone insuranceCompany insurancePolicyNumber insuranceExpiry insurancePhoto')
        .lean()
));
