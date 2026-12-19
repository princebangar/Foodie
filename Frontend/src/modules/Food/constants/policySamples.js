/** Starter text admin can insert into an empty policy (then edit and save). Not used by the apps. */
export const REFUND_SAMPLE = `## 1. Overview
This policy explains when you get a refund on Foodie for delivery, takeaway and dine-in orders, and how long it takes. It works like the refund rules on leading food apps in India.

## 2. Cancelling your order
- You can cancel free of charge within 60 seconds of placing the order, or any time before the restaurant accepts it.
- After the restaurant accepts and starts preparing your food, a cancellation can be charged up to 100% of the order value, because the food is already being made.
- If the restaurant or Foodie cancels your order (item out of stock, restaurant closed, no delivery partner), you get a full refund.
- Orders cannot be cancelled after they are picked up by the delivery partner.

## 3. When you get a full refund
- The order was cancelled by the restaurant or by Foodie.
- You were charged but the order was not placed (payment failure).
- The order was not delivered at all.

## 4. When you get a partial refund
- Items are missing from your order.
- You received the wrong item.
- The food was spilled, damaged, stale or unsafe to eat.
Report it in Help within 24 hours of delivery with clear photos. Our team checks every request and refunds the affected items.

## 5. When there is no refund
- You cancelled after the restaurant started preparing the food.
- The delivery partner could not reach you at the address, or you did not answer calls.
- Complaints about taste or spice level that are a personal preference.
- Requests raised more than 24 hours after delivery.

## 6. How you get your money back
- Online payments (UPI, card, net banking): refunded to the original payment method in 5-7 working days.
- Foodie wallet: refunded instantly to the wallet.
- Cash on delivery: refunded to your Foodie wallet.

## 7. Takeaway and dine-in
- Takeaway orders can be cancelled free before the restaurant accepts them.
- Table bookings can be cancelled free up to the time shown on the booking. Late cancellations or no-shows may lose the booking amount.

## 8. Contact us
For any refund question go to Help & Support in the app, or email support@foodie.org.in.`

export const REFUND_GLANCE_SAMPLE = {
  glanceTitle: "Cancellation at a glance",
  glance: [
    { label: "Free cancellation window", value: "60 seconds", note: "after placing the order, or until the restaurant accepts" },
    { label: "Cancellation fee", value: "Up to 100%", note: "once the restaurant starts preparing the food" },
    { label: "Refund to UPI / card", value: "5-7 days", note: "to the original payment method" },
    { label: "Refund to wallet", value: "Instant", note: "for wallet and COD orders" },
  ],
  stepsTitle: "What you pay, step by step",
  stepsSubtitle: "The charge depends on how far your order has progressed when you cancel.",
  steps: [
    { title: "Before the restaurant accepts", desc: "Cancel anytime, nothing is charged.", badge: "Full refund" },
    { title: "Within 60 seconds of ordering", desc: "Changed your mind quickly? Cancel inside the free window.", badge: "Full refund" },
    { title: "After the restaurant starts preparing", desc: "Food is being made for you.", badge: "Up to 100% fee" },
    { title: "After pickup by the delivery partner", desc: "The order cannot be cancelled now.", badge: "No refund" },
    { title: "Restaurant or Foodie cancels", desc: "Item unavailable, restaurant closed or no rider.", badge: "Full refund" },
  ],
}
