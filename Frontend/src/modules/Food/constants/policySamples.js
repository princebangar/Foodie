/** Starter text admin can insert into an empty policy (then edit and save). Not used by the apps. */
export const REFUND_SAMPLE = `## 1. Overview
This policy explains when you get a refund on Foodie for delivery, takeaway and dine-in orders, and how the money comes back to you.

## 2. Cancelling your order
- You can cancel from the order page until the restaurant starts preparing your food. You get the full amount back.
- Once the restaurant starts preparing, the order can no longer be cancelled in the app, because the food is already being made.
- If the restaurant or Foodie cancels your order (item out of stock, restaurant closed, no delivery partner), you get a full refund.

## 3. When you get a full refund
- You cancelled before the restaurant started preparing the food.
- The order was cancelled by the restaurant or by Foodie.
- You were charged but the order was not placed (payment failure).
- The order was not delivered at all.

## 4. When you can get a partial refund
- Items are missing from your order.
- You received the wrong item.
- The food was spilled, damaged, stale or unsafe to eat.
Report it in Help within 24 hours of delivery with clear photos. Our team checks every request and refunds the affected items.

## 5. When there is no refund
- The delivery partner could not reach you at the address, or you did not answer calls.
- Complaints about taste or spice level that are a personal preference.
- Requests raised more than 24 hours after delivery.

## 6. How you get your money back
- When you cancel a prepaid order in the app, the amount is added to your Foodie wallet right away. You can use it on your next order.
- If a payment failed and your bank took the money, the bank normally returns it in 5-7 working days.
- Cash on delivery orders that are cancelled need no refund, because nothing was paid.

## 7. Contact us
For any refund question go to Help & Support in the app, or email support@foodie.org.in.`

export const REFUND_GLANCE_SAMPLE = {
  glanceTitle: "Cancellation at a glance",
  glance: [
    {
      label: "Free cancellation",
      value: "Until preparing",
      note: "before the restaurant starts making your food"
    },
    {
      label: "Cancellation fee",
      value: "No charge",
      note: "while the app lets you cancel"
    },
    {
      label: "Refund",
      value: "Instant",
      note: "prepaid amount goes to your Foodie wallet"
    },
    {
      label: "Report a problem",
      value: "24 hours",
      note: "after delivery, with photos"
    }
  ],
  stepsTitle: "What you pay, step by step",
  stepsSubtitle: "It depends on how far your order has moved when you cancel.",
  steps: [
    {
      title: "Before the restaurant starts preparing",
      desc: "Cancel from the order page.",
      badge: "Full refund"
    },
    {
      title: "After the restaurant starts preparing",
      desc: "The food is being made, the order cannot be cancelled in the app.",
      badge: "No refund"
    },
    {
      title: "Restaurant or Foodie cancels",
      desc: "Item unavailable, restaurant closed or no delivery partner.",
      badge: "Full refund"
    },
    {
      title: "Missing, wrong or damaged items",
      desc: "Report in Help within 24 hours with photos.",
      badge: "Partial refund"
    }
  ]
}
