export const STORE_INFO = {
  brandName: "H&A Clothing",
  tagline: "Contemporary Womenswear Crafted in Sri Lanka",
  flagshipAddress: "No. 42, Colombo Road, Kurunegala 60000, Sri Lanka",
  phoneDisplay: "+94 74 387 5049",
  whatsappNumber: "94743875049",
  supportEmail: "support@haclothing.lk",
  hours: [
    { days: "Monday – Saturday", time: "9:30 AM – 7:30 PM" },
    { days: "Sunday & Poya Days", time: "10:00 AM – 5:00 PM" },
  ],
  freeShippingThreshold: "LKR 15,000",
  standardDeliveryFee: "LKR 400",
  expressDeliveryFee: "LKR 750",
  codMaxLimit: "LKR 25,000",
};

export const ABOUT_PILLARS = [
  {
    eyebrow: "01 · ATELIER CRAFT",
    title: "Thoughtful Silhouettes",
    description:
      "Every blouse, dress, and everyday essential is pattern-drafted in small batches for a flattering, breathable fit suited to Sri Lanka's tropical climate.",
  },
  {
    eyebrow: "02 · RESPONSIBLE FABRICS",
    title: "Selected Natural Weaves",
    description:
      "We partner with trusted textile mills to source soft cottons, breathable linens, and fluid crepes finished with durable stitching.",
  },
  {
    eyebrow: "03 · ISLANDWIDE CARE",
    title: "Kurunegala to Every Doorstep",
    description:
      "Born at our Kurunegala flagship boutique, H&A Clothing delivers curated seasonal capsules directly to wardrobes across all 25 districts.",
  },
];

export const FAQ_CATEGORIES = [
  "All",
  "Orders & Delivery",
  "Returns & Exchanges",
  "Payments",
  "Sizing & Care",
];

export const FAQ_ITEMS = [
  {
    id: "del-1",
    category: "Orders & Delivery",
    question: "How long does islandwide delivery take?",
    answer:
      "Orders within Colombo and Kurunegala city limits arrive within 1–2 working days. Outstation deliveries across Sri Lanka take 2–4 working days via our tracked courier partners.",
  },
  {
    id: "del-2",
    category: "Orders & Delivery",
    question: "How do I qualify for complimentary courier delivery?",
    answer:
      "All orders totaling LKR 15,000 or above automatically receive complimentary standard courier delivery islandwide. Orders below LKR 15,000 carry a flat standard fee of LKR 400 (or LKR 750 for express dispatch).",
  },
  {
    id: "del-3",
    category: "Orders & Delivery",
    question: "Can I track my order after placing it?",
    answer:
      "Yes. Once your parcel is dispatched from our Kurunegala studio, you can view live status updates under Account → Orders using your order number.",
  },
  {
    id: "ret-1",
    category: "Returns & Exchanges",
    question: "What is your size exchange and return window?",
    answer:
      "We accept size or style exchanges within 14 days of delivery, provided the garment is unworn, unwashed, and has all original H&A Clothing hangtags intact.",
  },
  {
    id: "ret-2",
    category: "Returns & Exchanges",
    question: "Are sale items eligible for exchange?",
    answer:
      "Items purchased during promotional events or in the Sale section can be exchanged for another size of the same style subject to stock availability, but are not eligible for cash refunds.",
  },
  {
    id: "pay-1",
    category: "Payments",
    question: "Which payment methods do you accept?",
    answer:
      "We accept Visa and Mastercard online via Stripe and PayHere, local bank transfers, and Cash on Delivery (COD) for orders up to LKR 25,000.",
  },
  {
    id: "pay-2",
    category: "Payments",
    question: "Is online card payment secure?",
    answer:
      "Yes. All card transactions are encrypted and processed directly through PCI-DSS compliant gateways (Stripe and PayHere). H&A Clothing never stores your card details.",
  },
  {
    id: "siz-1",
    category: "Sizing & Care",
    question: "How do I choose the right size?",
    answer:
      "Each product page includes bust, waist, hip, and length measurements in inches and centimeters. If you are between sizes, our styling team on WhatsApp (+94 74 387 5049) is happy to help.",
  },
];

export const POLICY_SECTIONS = {
  shipping: {
    key: "shipping",
    label: "Shipping & Delivery",
    updatedAt: "December 2026",
    intro:
      "We dispatch all confirmed orders from our Kurunegala fulfillment studio Monday through Saturday.",
    points: [
      "Complimentary standard courier delivery applies automatically to orders over LKR 15,000.",
      "Standard islandwide courier fee is LKR 400; Express priority dispatch is LKR 750.",
      "Estimated transit times: 1–2 working days for Kurunegala & Colombo suburbs, and 2–4 working days for all other provinces.",
      "Orders placed before 2:00 PM on business days are handed over to the courier the same afternoon.",
      "Please ensure a reachable local mobile number is provided so our courier rider can coordinate delivery.",
    ],
  },
  returns: {
    key: "returns",
    label: "Returns & Exchanges",
    updatedAt: "December 2026",
    intro:
      "We want every H&A Clothing piece to fit effortlessly. If a size does not feel right, we offer a straightforward 14-day exchange process.",
    points: [
      "Exchange requests must be initiated within 14 calendar days of receiving your order.",
      "Garments must be unworn, unwashed, free of perfume or makeup marks, and returned with original tags and packaging.",
      "Exchanges can be arranged via courier pickup or in person at our Kurunegala flagship store.",
      "If an item arrives damaged or defective, H&A Clothing covers 100% of return shipping and provides an immediate replacement or full refund.",
      "Approved card refunds are processed back to the original payment method within 5–7 business days.",
    ],
  },
  privacy: {
    key: "privacy",
    label: "Privacy Policy",
    updatedAt: "December 2026",
    intro:
      "H&A Clothing respects your personal privacy and handles customer information strictly in accordance with Sri Lankan data protection standards.",
    points: [
      "We collect only the information required to fulfill your orders, manage your account, and provide customer support (name, email, phone, and shipping address).",
      "Your delivery phone number and address are shared solely with our authorized courier partners for parcel delivery.",
      "Card payments are handled securely by Stripe and PayHere; we never store raw credit or debit card numbers on our servers.",
      "You may update or request deletion of your saved addresses and profile data at any time through your account settings or by emailing support@haclothing.lk.",
    ],
  },
  terms: {
    key: "terms",
    label: "Terms & Conditions",
    updatedAt: "December 2026",
    intro:
      "By browsing or placing an order on the H&A Clothing online store, you agree to the following store terms.",
    points: [
      "All prices are listed in Sri Lankan Rupees (LKR) and include applicable local taxes.",
      "Cash on Delivery (COD) is available for orders up to LKR 25,000; orders above this threshold require online card payment.",
      "We make every effort to display garment colors accurately, though slight variations may occur depending on device screen calibration.",
      "H&A Clothing reserves the right to cancel or refund orders in the rare event of an inventory discrepancy or suspected fraudulent activity.",
    ],
  },
};
