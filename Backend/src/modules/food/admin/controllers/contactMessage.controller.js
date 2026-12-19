import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { sendResponse } from '../../../../utils/response.js';
import { ValidationError } from '../../../../core/auth/errors.js';
import { getClientIp } from '../../../../middleware/rateLimit.js';
import { readAppConfigValue } from '../services/appConfig.service.js';
import { FoodContactMessage } from '../models/contactMessage.model.js';

// Open to everyone, so a few messages per visitor are enough
export const contactMessageLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    validate: false,
    keyGenerator: (req) => String(getClientIp(req) || 'unknown'),
    message: { success: false, message: 'Too many messages. Please try again later or call us.' }
});

const text = (v) => (typeof v === 'string' ? v.trim() : '');

/** Returns the cleaned message or throws a ValidationError. */
export function parseContactMessage(body) {
    const name = text(body?.name).slice(0, 80);
    const phone = text(body?.phone);
    const email = text(body?.email);
    const message = text(body?.message);
    if (!name) throw new ValidationError('Please enter your name');
    if (!phone && !email) throw new ValidationError('Please enter a phone number or email');
    if (phone && !/^\+?[\d\s-]{7,18}$/.test(phone)) throw new ValidationError('Please enter a valid phone number');
    if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) throw new ValidationError('Please enter a valid email');
    if (message.length < 5) throw new ValidationError('Please write your message');
    if (message.length > 2000) throw new ValidationError('Message is too long');
    return { name, phone, email, message };
}

const idOf = (req) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw new ValidationError('Invalid message id');
    return req.params.id;
};

const handle = (fn, okMessage) => async (req, res, next) => {
    try {
        return sendResponse(res, 200, okMessage, await fn(req));
    } catch (error) {
        return next(error);
    }
};

export const createContactMessage = handle(async (req) => {
    if ((await readAppConfigValue('landing_cms', 'contact.formEnabled', true)) === false) {
        throw new ValidationError('The contact form is turned off. Please call or email us.');
    }
    await FoodContactMessage.create(parseContactMessage(req.body));
    return null;
}, 'Message sent');

export const listContactMessages = handle(async (req) => {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = 20;
    const filter = ['new', 'done'].includes(req.query.status) ? { status: req.query.status } : {};
    const [items, total, unread] = await Promise.all([
        FoodContactMessage.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
        FoodContactMessage.countDocuments(filter),
        FoodContactMessage.countDocuments({ status: 'new' })
    ]);
    return { items, total, unread, page, pages: Math.max(1, Math.ceil(total / limit)) };
}, 'Messages');

export const updateContactMessage = handle(async (req) => {
    const status = req.body?.status;
    if (!['new', 'done'].includes(status)) throw new ValidationError('Invalid status');
    return FoodContactMessage.findByIdAndUpdate(idOf(req), { $set: { status } }, { new: true }).lean();
}, 'Updated');

export const deleteContactMessage = handle(async (req) => {
    await FoodContactMessage.deleteOne({ _id: idOf(req) });
    return null;
}, 'Deleted');
