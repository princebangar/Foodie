import mongoose from 'mongoose';
import { FoodOrder } from '../../orders/models/order.model.js';
import { FoodUser } from '../../../../core/users/user.model.js';
import { ValidationError } from '../../../../core/auth/errors.js';
import { sendResponse } from '../../../../utils/response.js';
import { createInboxNotifications } from '../../../../core/notifications/notification.service.js';
import { notifyOwnersSafely } from '../../../../core/notifications/firebase.service.js';
import { getAppConfig } from '../services/appConfig.service.js';

/**
 * Admin > Customers > Segments.
 *  - reputed:    customers with at least N delivered orders (Admin sets N, default 15)
 *  - cancellers: customers who cancelled at least M orders themselves (default 3)
 */
export async function listCustomerSegmentController(req, res, next) {
    try {
        const type = String(req.query.type || 'reputed');
        const cfg = await getAppConfig('customer_segments');
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 200);
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const min = Math.max(
            parseInt(req.query.min, 10) || (type === 'cancellers' ? cfg.frequentCancellerMinCancels : cfg.reputedMinOrders),
            1
        );

        const pipeline = [
            { $match: { userId: { $ne: null } } },
            {
                $group: {
                    _id: '$userId',
                    totalOrders: { $sum: 1 },
                    delivered: { $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, 1, 0] } },
                    cancelledByUser: { $sum: { $cond: [{ $eq: ['$orderStatus', 'cancelled_by_user'] }, 1, 0] } },
                    spent: {
                        $sum: { $cond: [{ $eq: ['$orderStatus', 'delivered'] }, { $ifNull: ['$pricing.total', 0] }, 0] }
                    },
                    lastOrderAt: { $max: '$createdAt' }
                }
            },
            { $match: type === 'cancellers' ? { cancelledByUser: { $gte: min } } : { delivered: { $gte: min } } },
            { $sort: type === 'cancellers' ? { cancelledByUser: -1, lastOrderAt: -1 } : { delivered: -1, spent: -1 } },
            {
                $facet: {
                    rows: [{ $skip: (page - 1) * limit }, { $limit: limit }],
                    total: [{ $count: 'n' }]
                }
            }
        ];
        const [agg] = await FoodOrder.aggregate(pipeline);
        const rows = agg?.rows || [];
        const total = agg?.total?.[0]?.n || 0;
        const users = await FoodUser.find({ _id: { $in: rows.map((r) => r._id) } })
            .select('name phone email isActive isCodBlocked profileImage createdAt')
            .lean();
        const userMap = new Map(users.map((u) => [String(u._id), u]));

        const data = rows.map((r) => {
            const u = userMap.get(String(r._id)) || {};
            return {
                userId: r._id,
                name: u.name || 'Customer',
                phone: u.phone || '',
                email: u.email || '',
                profileImage: u.profileImage || '',
                isActive: u.isActive !== false,
                isCodBlocked: !!u.isCodBlocked,
                totalOrders: r.totalOrders,
                delivered: r.delivered,
                cancelledByUser: r.cancelledByUser,
                cancelRate: r.totalOrders ? Math.round((r.cancelledByUser / r.totalOrders) * 100) : 0,
                spent: Math.round(r.spent || 0),
                lastOrderAt: r.lastOrderAt
            };
        });

        return sendResponse(res, 200, 'Customers fetched', {
            type,
            min,
            items: data,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) }
        });
    } catch (error) {
        next(error);
    }
}

/** POST { userIds: [], title, message, category? } -> inbox + push to each customer. */
export async function notifyCustomerSegmentController(req, res, next) {
    try {
        const ids = (Array.isArray(req.body?.userIds) ? req.body.userIds : [])
            .map(String)
            .filter((id) => mongoose.Types.ObjectId.isValid(id))
            .slice(0, 1000);
        const title = String(req.body?.title || '').trim();
        const message = String(req.body?.message || '').trim();
        const category = String(req.body?.category || 'special_offer').trim();
        if (!ids.length) throw new ValidationError('Select at least one customer');
        if (!title || !message) throw new ValidationError('Title and message are required');

        await createInboxNotifications({
            notifications: ids.map((id) => ({
                ownerType: 'USER',
                ownerId: id,
                title,
                message,
                category,
                link: String(req.body?.link || '').trim()
            }))
        });
        void notifyOwnersSafely(
            ids.map((id) => ({ ownerType: 'USER', ownerId: id })),
            { title, body: message, data: { type: category } }
        );
        return sendResponse(res, 200, `Sent to ${ids.length} customer(s)`, { sent: ids.length });
    } catch (error) {
        next(error);
    }
}
