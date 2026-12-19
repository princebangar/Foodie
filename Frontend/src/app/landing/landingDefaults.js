/**
 * Built-in content of the landing page. Admin > Website Landing Page overrides it per section, and it is what visitors
 * see while (or if) that content cannot be loaded. Same values as landing_cms in Backend appConfig.service.js.
 */
export const LANDING_DEFAULTS = {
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
}

/** One section: admin's values over the built-in ones. */
export const landingSection = (cms, key) => ({ ...LANDING_DEFAULTS[key], ...(cms?.[key] || {}) })
