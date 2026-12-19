import { FoodOrder } from '../../orders/models/order.model.js';
import { FoodDeliveryPartner } from '../../delivery/models/deliveryPartner.model.js';
import { sendResponse } from '../../../../utils/response.js';

const parseDate = (v, endOfDay = false) => {
    if (!v) return null;
    const d = new Date(String(v));
    if (Number.isNaN(d.getTime())) return null;
    if (endOfDay) d.setHours(23, 59, 59, 999);
    else d.setHours(0, 0, 0, 0);
    return d;
};

/**
 * Admin > Reports > Delivery Partner Report.
 * Per partner: orders assigned, delivered, cancelled, earnings, cash collected, average rating.
 * Query: from, to (YYYY-MM-DD), search, page, limit.
 */
export async function getDeliveryPartnerReportController(req, res, next) {
    try {
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 500);
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const from = parseDate(req.query.from);
        const to = parseDate(req.query.to, true);

        const match = { 'dispatch.deliveryPartnerId': { $ne: null } };
        if (from || to) {
            match.createdAt = {};
            if (from) match.createdAt.$gte = from;
            if (to) match.createdAt.$lte = to;
        }

        let partnerFilterIds = null;
        const search = String(req.query.search || '').trim().slice(0, 60);
        if (search) {
            const term = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const found = await FoodDeliveryPartner.find({
                $or: [{ name: { $regex: term, $options: 'i' } }, { phone: { $regex: term, $options: 'i' } }]
            }).select('_id').limit(500).lean();
            partnerFilterIds = found.map((p) => p._id);
            match['dispatch.deliveryPartnerId'] = { $in: partnerFilterIds };
        }

        const [agg] = await FoodOrder.aggregate([
            { $match: match },
            {
                $group: {
                    _id: '$dispatch.deliveryPartnerId',
                    totalOrders: { $sum: 1 },
                    delivered: { $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, 1, 0] } },
                    cancelled: { $sum: { $cond: [{ $regexMatch: { input: '$orderStatus', regex: /^cancelled/ } }, 1, 0] } },
                    earnings: { $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, { $ifNull: ['$riderEarning', 0] }, 0] } },
                    cashCollected: {
                        $sum: {
                            $cond: [
                                { $and: [{ $eq: ['$orderStatus', 'delivered'] }, { $eq: ['$payment.method', 'cash'] }] },
                                { $ifNull: ['$pricing.total', 0] },
                                0
                            ]
                        }
                    },
                    orderValue: { $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, { $ifNull: ['$pricing.total', 0] }, 0] } },
                    ratingSum: { $sum: { $ifNull: ['$ratings.deliveryPartner.rating', 0] } },
                    ratingCount: { $sum: { $cond: [{ $gt: [{ $ifNull: ['$ratings.deliveryPartner.rating', 0] }, 0] }, 1, 0] } },
                    lastOrderAt: { $max: '$createdAt' }
                }
            },
            { $sort: { delivered: -1, earnings: -1 } },
            {
                $facet: {
                    rows: [{ $skip: (page - 1) * limit }, { $limit: limit }],
                    total: [{ $count: 'n' }],
                    summary: [
                        {
                            $group: {
                                _id: null,
                                partners: { $sum: 1 },
                                totalOrders: { $sum: '$totalOrders' },
                                delivered: { $sum: '$delivered' },
                                cancelled: { $sum: '$cancelled' },
                                earnings: { $sum: '$earnings' },
                                cashCollected: { $sum: '$cashCollected' }
                            }
                        }
                    ]
                }
            }
        ]);

        const rows = agg?.rows || [];
        const partners = await FoodDeliveryPartner.find({ _id: { $in: rows.map((r) => r._id) } })
            .select('name phone vehicleType vehicleNumber status isOnline availabilityStatus profilePhoto')
            .lean();
        const pMap = new Map(partners.map((p) => [String(p._id), p]));

        const items = rows.map((r) => {
            const p = pMap.get(String(r._id)) || {};
            return {
                partnerId: r._id,
                name: p.name || 'Partner',
                phone: p.phone || '',
                vehicle: [p.vehicleType, p.vehicleNumber].filter(Boolean).join(' · '),
                status: p.status || '',
                totalOrders: r.totalOrders,
                delivered: r.delivered,
                cancelled: r.cancelled,
                completionRate: r.totalOrders ? Math.round((r.delivered / r.totalOrders) * 100) : 0,
                earnings: Math.round(r.earnings || 0),
                cashCollected: Math.round(r.cashCollected || 0),
                orderValue: Math.round(r.orderValue || 0),
                avgRating: r.ratingCount ? Number((r.ratingSum / r.ratingCount).toFixed(1)) : null,
                ratingCount: r.ratingCount,
                lastOrderAt: r.lastOrderAt
            };
        });

        const total = agg?.total?.[0]?.n || 0;
        const s = agg?.summary?.[0] || {};
        return sendResponse(res, 200, 'Delivery partner report', {
            items,
            summary: {
                partners: s.partners || 0,
                totalOrders: s.totalOrders || 0,
                delivered: s.delivered || 0,
                cancelled: s.cancelled || 0,
                earnings: Math.round(s.earnings || 0),
                cashCollected: Math.round(s.cashCollected || 0)
            },
            pagination: { page, limit, total, pages: Math.ceil(total / limit) }
        });
    } catch (error) {
        next(error);
    }
}
