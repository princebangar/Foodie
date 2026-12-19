import mongoose from 'mongoose';

/** A message sent from the website's Contact form (Admin > Website Landing Page > Messages). */
const contactMessageSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 80 },
        phone: { type: String, default: '', trim: true, maxlength: 20 },
        email: { type: String, default: '', trim: true, maxlength: 120 },
        message: { type: String, required: true, trim: true, maxlength: 2000 },
        status: { type: String, enum: ['new', 'done'], default: 'new' }
    },
    { collection: 'food_contact_messages', timestamps: true }
);
contactMessageSchema.index({ status: 1, createdAt: -1 });

export const FoodContactMessage = mongoose.model('FoodContactMessage', contactMessageSchema);
