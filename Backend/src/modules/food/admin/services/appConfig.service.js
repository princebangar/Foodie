import { FoodSystemConfig } from '../models/systemConfig.model.js';
import { ValidationError } from '../../../../core/auth/errors.js';

/**
 * Admin-editable JSON settings ("app config"). Each key is one FoodSystemConfig document whose
 * value is an object. Reads always return DEFAULTS deep-merged with what admin saved, so a field
 * added later shows up with its default without a migration. Arrays are replaced, not merged.
 *
 * `public: true` keys can be read without login (landing page, apps before sign-in).
 */

const field = (enabled = true, required = false, label = '') => ({ enabled, required, label });

const COUNTRIES = [
    { code: 'IN', name: 'India', dial: '+91', flag: '🇮🇳', digits: 10, enabled: true },
    { code: 'AE', name: 'United Arab Emirates', dial: '+971', flag: '🇦🇪', digits: 9, enabled: true },
    { code: 'US', name: 'United States', dial: '+1', flag: '🇺🇸', digits: 10, enabled: true },
    { code: 'GB', name: 'United Kingdom', dial: '+44', flag: '🇬🇧', digits: 10, enabled: true },
    { code: 'SA', name: 'Saudi Arabia', dial: '+966', flag: '🇸🇦', digits: 9, enabled: true },
    { code: 'NP', name: 'Nepal', dial: '+977', flag: '🇳🇵', digits: 10, enabled: true },
    { code: 'BD', name: 'Bangladesh', dial: '+880', flag: '🇧🇩', digits: 10, enabled: true },
    { code: 'SG', name: 'Singapore', dial: '+65', flag: '🇸🇬', digits: 8, enabled: true },
    { code: 'CA', name: 'Canada', dial: '+1', flag: '🇨🇦', digits: 10, enabled: true },
    { code: 'AU', name: 'Australia', dial: '+61', flag: '🇦🇺', digits: 9, enabled: true }
];

const CUISINES = [
    'North Indian', 'South Indian', 'Chinese', 'Biryani', 'Pizza', 'Burger', 'Fast Food', 'Street Food',
    'Mughlai', 'Punjabi', 'Rajasthani', 'Gujarati', 'Maharashtrian', 'Bengali', 'Hyderabadi', 'Kerala',
    'Italian', 'Continental', 'Thai', 'Japanese', 'Mexican', 'Arabian', 'Lebanese', 'Momos', 'Rolls',
    'Sandwich', 'Healthy Food', 'Salad', 'Desserts', 'Ice Cream', 'Bakery', 'Cafe', 'Beverages', 'Juices',
    'Tea', 'Coffee', 'Sweets', 'Seafood', 'Kebab', 'Tandoor', 'Thali', 'Pure Veg'
];

export const APP_CONFIG_DEFAULTS = {
    landing_cms: {
        public: true,
        value: {
            theme: {
                primary: '#D32F2F',
                accent: '#E64A53',
                band: '#F35E6B',
                logo: ''
            },
            header: {
                enabled: true,
                showLogo: true,
                links: [
                    { label: 'Home', href: '#home' },
                    { label: 'About', href: '#features' },
                    { label: 'How it works', href: '#how-it-works' },
                    { label: 'For Restaurants', href: '#partner-restaurant' },
                    { label: 'For Delivery Partners', href: '#partner-delivery' },
                    { label: 'FAQ', href: '#faq' },
                    { label: 'Contact', href: '#contact-us' }
                ],
                buttonText: 'Get the app',
                buttonHref: 'app:user'
            },
            hero: {
                title: 'Food delivery & takeaway',
                subtitle: 'Experience fast & easy online ordering on the Foodie app',
                video: '',
                image: '',
                scrollText: 'Scroll down'
            },
            about: {
                enabled: true,
                title: 'Good food,\nwithout the wait',
                text: 'Find great places to eat nearby, then get your meal delivered or have it ready for pickup when you arrive.',
                images: ['', '', '']
            },
            services: {
                enabled: true,
                items: [
                    { icon: 'rocket', title: 'Lightning Fast', text: 'Delivery under 30 mins' },
                    { icon: 'award', title: 'Premium Quality', text: 'Top-rated restaurants' },
                    { icon: 'navigation', title: 'Live Tracking', text: 'Real-time order updates' }
                ]
            },
            appFeatures: {
                enabled: true,
                title: 'Everything you need,\nin one app',
                text: 'Veg mode, party orders, curated collections\nand offers, all a tap away'
            },
            howItWorks: {
                enabled: true,
                title: 'How It',
                titleHighlight: 'Works',
                subtitle: 'Your journey to a perfect meal in four simple steps.',
                steps: [
                    { icon: 'map', title: 'Browse Restaurants', text: 'Discover premium dining spots near you.' },
                    { icon: 'food', title: 'Reserve / Order', text: 'Book a table or schedule a takeaway.' },
                    { icon: 'clock', title: 'Reach Restaurant', text: 'Arrive at your scheduled time.' },
                    { icon: 'star', title: 'Enjoy Your Meal', text: 'Dine in or pick up effortlessly.' }
                ]
            },
            audiences: {
                restaurant: {
                    enabled: true,
                    badge: 'Become a Restaurant Partner',
                    title: 'Grow your restaurant with',
                    titleHighlight: 'Foodie',
                    text: 'Reach more customers for dine-in and takeaway. Register your restaurant online in four easy steps.',
                    steps: [
                        { title: 'Login with mobile', text: 'Verify your number with a quick OTP.' },
                        { title: 'Add restaurant details', text: 'Name, owner details, contact and location.' },
                        { title: 'Upload menu & documents', text: 'Menu photos, PAN, GST, FSSAI and bank details.' },
                        { title: 'Get verified & go live', text: 'Our team reviews it and you start taking orders.' }
                    ]
                },
                delivery: {
                    enabled: true,
                    badge: 'Become a Delivery Partner',
                    title: 'Ride with Foodie,',
                    titleHighlight: 'earn on your time',
                    text: "Sign up from your phone, upload your documents and start delivering once you're approved.",
                    steps: [
                        { title: 'Login with mobile', text: 'Enter your number and verify the OTP.' },
                        { title: 'Fill basic details', text: 'Your name, vehicle and ID numbers.' },
                        { title: 'Upload documents', text: 'Profile photo, Aadhar, PAN and driving license.' },
                        { title: 'Go online & earn', text: 'Once approved, switch on and start delivering.' }
                    ]
                }
            },
            dining: {
                enabled: true,
                title: 'Dine in or take away,',
                titleHighlight: 'without the queue',
                text: 'Find a place, book your table or order ahead, then pay the bill from your phone.',
                mainImage: '',
                foodImage: '',
                points: [
                    { title: 'Table Reservation', text: 'Book instantly and walk past the queue.' },
                    { title: 'Takeaway Scheduling', text: 'Order ahead and pick it up on your way.' },
                    { title: 'Digital Bills & Easy Payments', text: 'Split the bill and pay securely from your phone.' },
                    { title: 'Live Order Status', text: 'Know exactly when your food is ready.' }
                ]
            },
            vision: {
                enabled: true,
                label: 'OUR VISION',
                title: 'Good food should be easy for everyone',
                text: 'We want every customer, restaurant and delivery partner to have a fair and simple way to order, sell and deliver food.',
                items: [
                    { icon: 'heart', title: 'For customers', text: 'Easy ordering, clear prices and help when you need it.' },
                    { icon: 'store', title: 'For restaurants', text: 'A simple way to reach more customers nearby.' },
                    { icon: 'bike', title: 'For delivery partners', text: 'Work on your own time and see your earnings clearly.' }
                ]
            },
            // off until admin writes the real story
            journey: {
                enabled: false,
                title: 'Our journey',
                items: [
                    { label: 'The idea', title: '', text: '' },
                    { label: 'First orders', title: '', text: '' }
                ]
            },
            faq: {
                enabled: true,
                title: 'Frequently asked questions',
                subtitle: '',
                groups: [
                    {
                        id: 'customer', title: 'Customers',
                        items: [
                            { q: 'How do I place an order?', a: 'Open the Foodie app, choose a restaurant near you, add dishes to the cart and pay. You can follow the order live in the app.' },
                            { q: 'Can I book a table?', a: 'Yes. Open Dining in the app, pick a restaurant, choose the date, time and number of guests, then confirm the booking.' },
                            { q: 'How do I cancel an order?', a: 'Open the order in the app and tap Cancel. Charges, if any, are explained on the Refunds & Cancel page.' }
                        ]
                    },
                    {
                        id: 'restaurant', title: 'Restaurants',
                        items: [
                            { q: 'How do I register my restaurant?', a: 'Tap "Register your restaurant", log in with your mobile number, fill in the details and upload the documents. Our team reviews every request.' },
                            { q: 'Which documents are needed?', a: 'PAN, FSSAI license, owner Aadhaar, bank details and GST if you are registered for it.' }
                        ]
                    },
                    {
                        id: 'delivery', title: 'Delivery partners',
                        items: [
                            { q: 'How do I become a delivery partner?', a: 'Tap "Become a delivery partner", log in with your mobile number, fill in your details and upload your documents.' },
                            { q: 'When can I start?', a: 'As soon as our team approves your documents. Then go online in the app to receive orders.' }
                        ]
                    }
                ]
            },
            download: {
                enabled: true,
                title: 'Get the',
                titleHighlight: 'Foodie',
                titleEnd: 'App',
                text: 'Book tables, order takeaway and track every order live, plus offers you only get in the app.',
                qrText: 'Scan the QR code to\ndownload the app',
                qrImage: ''
            },
            // a person without a name is not shown, so the section stays hidden until admin fills it in
            founders: {
                enabled: true,
                label: 'LEADERSHIP',
                title: 'Meet the Founder & Co-Founder',
                subtitle: 'The people behind Foodie.',
                people: [
                    {
                        id: 'founder',
                        enabled: true,
                        name: '',
                        role: 'Founder & Director',
                        photo: '',
                        quote: '',
                        bio: ''
                    },
                    {
                        id: 'cofounder',
                        enabled: true,
                        name: '',
                        role: 'Co-Founder',
                        photo: '',
                        quote: '',
                        bio: ''
                    }
                ]
            },
            partners: {
                restaurantButton: 'Register your restaurant',
                restaurantUrl: '/food/restaurant/login',
                deliveryButton: 'Become a delivery partner',
                deliveryUrl: '/food/delivery/login'
            },
            storeLinks: {
                user: { android: 'https://play.google.com/store/apps/details?id=com.user.foodie', ios: '' },
                restaurant: { android: 'https://play.google.com/store/apps/details?id=com.restaurant.foodie', ios: '' },
                delivery: { android: 'https://play.google.com/store/apps/details?id=com.delivery.foodie', ios: '' },
                showAppStore: true,
                showPlayStore: true
            },
            contact: {
                enabled: true,
                title: 'Contact Us',
                subtitle: 'We are here to help you, every day.',
                name: 'Satish N Patil',
                phone: '8951781234',
                email: 'support@foodie.org.in',
                address: '',
                hours: 'Mon - Sun, 9:00 AM - 10:00 PM',
                formEnabled: true
            },
            support: {
                enabled: true,
                title: 'Support',
                text: 'Facing an issue with an order, a payment or your account? Our team replies quickly.',
                phone: '8951781234',
                email: 'support@foodie.org.in',
                whatsapp: '8951781234',
                hours: 'Mon - Sun, 9:00 AM - 10:00 PM'
            },
            footer: {
                enabled: true,
                tagline: "India's smartest dining and takeaway platform. Skip the lines, discover new tastes, and",
                taglineHighlight: 'dine better.',
                columns: [
                    {
                        id: 'foodie', title: 'Foodie', enabled: true,
                        links: [
                            { label: 'Home', href: '#home' },
                            { label: 'Features', href: '#features' },
                            { label: 'Our Team', href: '#founders' },
                            { label: 'Contact', href: '#contact-us' }
                        ]
                    },
                    {
                        id: 'restaurants', title: 'For Restaurants', enabled: true,
                        links: [
                            { label: 'Partner With Us', href: '#partner-restaurant' },
                            { label: 'Apps For You', href: 'app:restaurant' }
                        ]
                    },
                    {
                        id: 'delivery', title: 'For Delivery Partners', enabled: true,
                        links: [
                            { label: 'Become a Partner', href: '#partner-delivery' },
                            { label: 'Apps For You', href: 'app:delivery' }
                        ]
                    },
                    {
                        id: 'legal', title: 'Legal & Safety', enabled: true,
                        links: [
                            { label: 'Terms of Service', href: '/food/user/profile/terms' },
                            { label: 'Privacy Policy', href: '/food/user/profile/privacy' },
                            { label: 'Refunds & Cancel', href: '/food/user/profile/refund' }
                        ]
                    },
                    {
                        id: 'support', title: 'Support', enabled: true,
                        links: [
                            { label: 'Help & Support', href: '/food/user/profile/support-info' },
                            { label: 'Contact Us', href: '#contact-us' }
                        ]
                    }
                ],
                copyright: 'Foodie Technologies. All rights reserved.',
                madeIn: 'Made with ❤️ in India'
            }
        }
    },
    admin_login_cms: {
        public: true,
        value: {
            title: 'ADMIN PANEL',
            images: [
                { url: '/landing/burger-real.webp', label: 'Food' },
                { url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=900', label: 'Dining table' },
                { url: '/images/admin-delivery.svg', label: 'Delivery' }
            ]
        }
    },
    user_app_cms: {
        public: true,
        value: {
            login: {
                defaultCountry: 'IN',
                showCountryPicker: true,
                countries: COUNTRIES,
                showRememberMe: true,
                rememberMeDefault: true
            },
            quickFilters: {
                enabled: true,
                items: [
                    { id: 'under30', label: 'Under 30 mins', enabled: true },
                    { id: 'pureVeg', label: 'Pure Veg', enabled: true },
                    { id: 'rating4', label: 'Rating 4.0+', enabled: true },
                    { id: 'newToYou', label: 'New to you', enabled: true },
                    { id: 'greatOffers', label: 'Great offers', enabled: true },
                    { id: 'under45', label: 'Under 45 mins', enabled: true }
                ]
            },
            filterSheet: {
                enabled: true,
                groups: [
                    {
                        id: 'sort', title: 'Sort By', enabled: true, type: 'single',
                        options: [
                            { id: 'relevance', label: 'Relevance', enabled: true },
                            { id: 'rating', label: 'Rating: High to Low', enabled: true },
                            { id: 'deliveryTime', label: 'Delivery time: Low to High', enabled: true },
                            { id: 'costLow', label: 'Cost: Low to High', enabled: true },
                            { id: 'costHigh', label: 'Cost: High to Low', enabled: true },
                            { id: 'distance', label: 'Distance', enabled: true }
                        ]
                    },
                    {
                        id: 'time', title: 'Time', enabled: true, type: 'single',
                        options: [
                            { id: 'under30', label: 'Under 30 mins', enabled: true },
                            { id: 'under45', label: 'Under 45 mins', enabled: true }
                        ]
                    },
                    {
                        id: 'rating', title: 'Rating', enabled: true, type: 'single',
                        options: [
                            { id: 'rating35', label: 'Rated 3.5+', enabled: true },
                            { id: 'rating4', label: 'Rated 4.0+', enabled: true },
                            { id: 'rating45', label: 'Rated 4.5+', enabled: true }
                        ]
                    },
                    {
                        id: 'price', title: 'Dish Price', enabled: true, type: 'single',
                        options: [
                            { id: 'priceUnder200', label: 'Under ₹200', enabled: true },
                            { id: 'price200to350', label: '₹200 - ₹350', enabled: true },
                            { id: 'priceAbove350', label: 'Above ₹350', enabled: true }
                        ]
                    },
                    {
                        id: 'trust', title: 'Trust Markers', enabled: true, type: 'multi',
                        options: [
                            { id: 'pureVeg', label: 'Pure Veg', enabled: true },
                            { id: 'noPackaging', label: 'No packaging charges', enabled: true }
                        ]
                    },
                    {
                        id: 'collections', title: 'Collections', enabled: true, type: 'multi',
                        options: [
                            { id: 'previouslyOrdered', label: 'Previously ordered', enabled: true },
                            { id: 'newToYou', label: 'New to you', enabled: true },
                            { id: 'greatOffers', label: 'Great offers', enabled: true }
                        ]
                    }
                ]
            },
            feedingIndia: {
                enabled: true,
                title: 'Feeding India donation',
                description: 'Add a small amount to your order and help serve meals to people in need.',
                amounts: [2, 5, 10],
                defaultAmount: 0
            },
            tipping: {
                enabled: true,
                title: 'Tip your delivery partner',
                description: 'Your kindness means a lot! 100% of your tip goes to your delivery partner.',
                amounts: [20, 30, 50]
            },
            profile: {
                showSendFeedback: true,
                showNotificationSettings: true,
                showGiftCards: true,
                showDiningSection: true
            },
            giftCards: {
                enabled: true,
                amounts: [100, 250, 500, 1000, 2000],
                maxRewardTransfer: 20,
                validityDays: 365
            },
            ratings: {
                enabled: true,
                askDelivery: true,
                askApp: true,
                googleReviewUrl: ''
            }
        }
    },
    restaurant_onboarding: {
        public: true,
        value: {
            cuisines: CUISINES,
            maxCuisines: 3,
            fields: {
                manualAddress: field(true, true, 'Restaurant address (manual)'),
                gpsLocation: field(true, true, 'Live GPS location'),
                frontPhoto: field(true, true, 'Front / outside photo with board'),
                otherPhotos: field(true, false, 'Other restaurant photos'),
                menuImages: field(true, true, 'Menu images'),
                profileImage: field(true, true, 'Restaurant logo / profile image'),
                dineIn: field(true, false, 'Dine-in table reservation'),
                takeaway: field(true, false, 'Takeaway'),
                ownerAadhaarNumber: field(true, true, 'Owner Aadhaar number'),
                ownerAadhaarImage: field(true, true, 'Owner Aadhaar card upload'),
                panNumber: field(true, true, 'PAN number'),
                panImage: field(true, true, 'PAN card upload'),
                gst: field(true, false, 'GST details'),
                fssai: field(true, true, 'FSSAI details'),
                bankDetails: field(true, true, 'Bank account details'),
                bankProof: field(true, true, 'Cancelled cheque / passbook')
            },
            maxOtherPhotos: 6
        }
    },
    delivery_onboarding: {
        public: true,
        value: {
            fields: {
                alternatePhone: field(true, false, 'Alternate mobile number'),
                profilePhoto: field(true, true, 'Profile photo'),
                profilePhotoLiveOnly: field(false, false, 'Profile photo only from the camera (no gallery)'),
                aadhaarNumber: field(true, true, 'Aadhaar number'),
                aadhaarPhoto: field(true, true, 'Aadhaar card upload'),
                panNumber: field(true, true, 'PAN number'),
                panPhoto: field(true, true, 'PAN card upload'),
                drivingLicenseNumber: field(true, true, 'Driving licence number'),
                drivingLicensePhoto: field(true, true, 'Driving licence upload'),
                insuranceCompany: field(true, false, 'Insurance company name'),
                insurancePolicyNumber: field(true, false, 'Insurance policy number'),
                insuranceExpiry: field(true, false, 'Insurance expiry date'),
                insuranceCopy: field(true, false, 'Insurance copy upload')
            }
        }
    },
    partner_rules: {
        public: true,
        value: {
            otp: {
                takeawayPickupOtp: true,
                // off until the delivery app that asks for this code is installed by the partners
                riderPickupOtp: false,
                customerDeliveryOtp: true
            },
            packagingCharges: {
                enabled: true,
                maxAmount: 50
            },
            restaurantCancellation: {
                enabled: true,
                freeWindowMinutes: 15,
                chargeType: 'percent',
                chargeValue: 10,
                minCharge: 20,
                foodQualityDeductionPercent: 50,
                points: [
                    'You can cancel an order without any charge before you accept it.',
                    'After accepting, if you cancel after 15 minutes a minimum cancellation charge is deducted from your payout.',
                    'If a customer reports bad, stale, wrong or unsafe food with proper photo/video proof and our team verifies it, a part of the order value is deducted from your payout.',
                    'Repeated cancellations can lower your restaurant ranking or lead to temporary suspension.'
                ]
            },
            deliveryCancellation: {
                enabled: true,
                chargeAmount: 25,
                noShowChargeAmount: 50,
                points: [
                    'Once you accept an order you must reach the restaurant and deliver it.',
                    'If you cancel after accepting, a cancellation charge is deducted from your wallet.',
                    'If you do not reach the restaurant (no-show) after accepting, a higher no-show charge is deducted.',
                    'Genuine emergencies (accident, vehicle breakdown) reported through Help are reviewed and the charge can be waived.'
                ]
            },
        }
    },
    promotions_config: {
        public: true,
        value: {
            enabled: true,
            plans: [
                { id: 'day1', name: '1 Day boost', days: 1, price: 30, enabled: true },
                { id: 'week1', name: '7 Days boost', days: 7, price: 180, enabled: true },
                { id: 'month1', name: '1 Month boost', days: 30, price: 600, enabled: true }
            ],
            offerRequestsEnabled: true
        }
    },
    customer_segments: {
        public: false,
        value: {
            reputedMinOrders: 15,
            frequentCancellerMinCancels: 3
        }
    }
};

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export const deepMerge = (base, override) => {
    if (override === undefined) return base;
    if (!isPlainObject(base) || !isPlainObject(override)) return override;
    const out = { ...base };
    for (const [k, v] of Object.entries(override)) {
        out[k] = k in base ? deepMerge(base[k], v) : v;
    }
    return out;
};

const keyName = (key) => String(key || '').trim().toLowerCase();

export const isKnownAppConfigKey = (key) => Object.prototype.hasOwnProperty.call(APP_CONFIG_DEFAULTS, keyName(key));
export const isPublicAppConfigKey = (key) => isKnownAppConfigKey(key) && APP_CONFIG_DEFAULTS[keyName(key)].public === true;

const storageKey = (key) => `app_config_${keyName(key)}`;

const cache = new Map(); // key -> { at, value }
const CACHE_MS = 30 * 1000;

export async function getAppConfig(key) {
    const k = keyName(key);
    if (!isKnownAppConfigKey(k)) throw new ValidationError('Unknown config key');
    const hit = cache.get(k);
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;
    const doc = await FoodSystemConfig.findOne({ key: storageKey(k) }).lean();
    const stored = isPlainObject(doc?.value) ? doc.value : {};
    const value = deepMerge(APP_CONFIG_DEFAULTS[k].value, stored);
    cache.set(k, { at: Date.now(), value });
    return value;
}

export async function saveAppConfig(key, value, user) {
    const k = keyName(key);
    if (!isKnownAppConfigKey(k)) throw new ValidationError('Unknown config key');
    if (!isPlainObject(value)) throw new ValidationError('Config value must be an object');
    const size = JSON.stringify(value).length;
    if (size > 500 * 1024) throw new ValidationError('Config is too large');
    await FoodSystemConfig.findOneAndUpdate(
        { key: storageKey(k) },
        {
            $set: {
                key: storageKey(k),
                value,
                description: `Admin app config: ${k}`,
                updatedBy: { role: user?.role || 'ADMIN', adminId: user?._id || user?.userId, at: new Date() }
            }
        },
        { upsert: true, new: true }
    );
    cache.delete(k);
    return getAppConfig(k);
}

/** Last known value without waiting (defaults until the first load); refreshes itself in the background. */
export function peekAppConfig(key) {
    const k = keyName(key);
    const hit = cache.get(k);
    if (!hit || Date.now() - hit.at >= CACHE_MS) getAppConfig(k).catch(() => {});
    return hit?.value || APP_CONFIG_DEFAULTS[k].value;
}

/** Convenience for services: read one nested value with a fallback. */
export async function readAppConfigValue(key, path, fallback) {
    try {
        const cfg = await getAppConfig(key);
        const v = String(path).split('.').reduce((o, p) => (o == null ? undefined : o[p]), cfg);
        return v === undefined ? fallback : v;
    } catch {
        return fallback;
    }
}
