// Mock data. Every collection, field name and enum value is taken from sonic-back-end (see DATA-MAP.md).
// Shapes follow the real API responses (src/demo/demo-handlers.ts copies them) and the Prisma schema.
import { TEMPLATES } from "./seed-partners.js";

// ---- Enums (prisma/schema.prisma) ----
export const BUSINESS_TYPES = ["restaurant", "pharmacy", "shop", "grocery", "gadget", "flowers", "baby", "personal_care", "beverages", "other"];
// Display names for the BusinessType enum. The Flutter app maps its tiles to these same values (home_content.dart).
export const PARTNER_LABEL = {
  restaurant: { one: "Restaurant", many: "Restaurants", tile: "Food", icon: "utensils", color: "#F7941D", img: "assets/categories-v2/food.png" },
  pharmacy: { one: "Pharmacy", many: "Pharmacies", tile: "Pharmacy", icon: "pill", color: "#12B76A", img: "assets/categories-v2/pharmacy.png" },
  shop: { one: "Retail shop", many: "Retail shops", tile: "Retail", icon: "bag", color: "#7A5AF8", img: "assets/categories-v2/retail_supermarket.png" },
  grocery: { one: "Grocery", many: "Groceries", tile: "Grocery", icon: "basket", color: "#0E9F9F", img: "assets/categories-v2/grocery.png" },
  gadget: { one: "Gadget store", many: "Gadget stores", tile: "Gadget", icon: "gadget", color: "#2F6FED", img: "assets/categories-v2/gadget.png" },
  flowers: { one: "Florist", many: "Florists", tile: "Flowers", icon: "flower", color: "#E5489A", img: "assets/categories-v2/flowers.png" },
  baby: { one: "Baby store", many: "Baby stores", tile: "Baby", icon: "baby", color: "#3FB8E8", img: "assets/categories-v2/baby.png" },
  personal_care: { one: "Personal care", many: "Personal care shops", tile: "Personal care", icon: "lotion", color: "#B44FD6", img: "assets/categories-v2/personal_care.png" },
  beverages: { one: "Drinks shop", many: "Drinks shops", tile: "Beverage", icon: "cup", color: "#E8A100", img: "assets/categories-v2/beverages.png" },
  other: { one: "Other", many: "Other businesses", tile: "More", icon: "grid", color: "#6B7280", img: "assets/categories-v2/packages.png" },
};

// ---- Category and PackageSize tables (src/seed/generators/categories.ts) ----
export const PACKAGE_CATEGORIES = ["Delivery", "Food", "Grocery", "Gadget", "Health", "Flower", "Baby", "Skincare", "Package", "Retail", "Convenience", "Beverage"].map((label, i) => ({ id: "cat-" + (i + 1), label }));
// What a person sends: the backend category list is broad; the send flow offers the ones that make sense for a parcel.
export const SEND_CATEGORIES = ["Package", "Gadget", "Food", "Grocery", "Health", "Flower", "Baby", "Skincare", "Retail", "Convenience", "Beverage"];
export const PACKAGE_SIZES = [
  { id: "size-1", label: "Fits in a Laptop Bag", hint: "Documents, phones, small items", ic: "file" },
  { id: "size-2", label: "Fits in a Box", hint: "Shoes, gifts, a few kilos", ic: "box" },
  { id: "size-3", label: "Fits in a Car", hint: "Large or heavy things", ic: "car" },
];

// ---- PlatformSettings (admin Pricing page). Production values at the time of writing. ----
export const PRICING = { platform_min_order: 100, base_delivery_fee: 1200, per_km_after_2: 250, max_delivery_radius_km: 15, service_fee: 450 };
export const deliveryFeeFor = (km, p = PRICING) => p.base_delivery_fee + Math.max(0, Math.ceil(km) - 2) * p.per_km_after_2;

// ---- Cancellation and insurance rules as the current app words them (cancel_deliver_screen.dart, package_details_form.dart) ----
export const RULES = { cancelFeePercent: 30, cancelFreeMinutes: 5, insuranceNote: "60% refundable after 3 weeks of confirmed delivery", referralReward: 1000, welcomeVoucher: 1000 };

// ---- User home: the customer is in Lekki (src/demo HOME address) ----
export const HOME_PLACE = { label: "Home", address: "14 Fola Osibo Street, Lekki Phase 1, Lagos", landmark: "Close to Shoprite", lat: 6.4474, lng: 3.4647 };

// Real Lagos places from src/seed/data/addresses.ts, used for search results.
export const PLACES = [
  { address: "15 Admiralty Way, Lekki Phase 1", landmark: "Near Landmark Beach", lat: 6.4474, lng: 3.4647 },
  { address: "28 Adeola Odeku Street, Victoria Island", landmark: "Opposite Eko Hotel", lat: 6.4281, lng: 3.4219 },
  { address: "42 Fola Osibo Street, Lekki Phase 1", landmark: "Close to Shoprite", lat: 6.4423, lng: 3.4653 },
  { address: "10 Chevron Drive, Lekki", landmark: "Near Chevron Roundabout", lat: 6.4345, lng: 3.4733 },
  { address: "31 Allen Avenue, Ikeja", landmark: "Near Allen Roundabout", lat: 6.6018, lng: 3.3515 },
  { address: "42 Opebi Road, Ikeja", landmark: "Close to Opebi Link Bridge", lat: 6.5967, lng: 3.3547 },
  { address: "25 Awolowo Way, Ikeja", landmark: "Near Ikeja City Mall", lat: 6.6045, lng: 3.3489 },
  { address: "12 Akin Adesola Street, Victoria Island", landmark: "Near Eko Hotel", lat: 6.4289, lng: 3.4201 },
  { address: "16 Adeola Odeku Street, Victoria Island", landmark: "Near Silverbird Galleria", lat: 6.4298, lng: 3.4189 },
  { address: "3 Marina Road, Lagos Island", landmark: "Near the Marina jetty", lat: 6.4531, lng: 3.3958 },
  { address: "17 Opebi Road, Ikeja", landmark: "Beside the filling station", lat: 6.5944, lng: 3.3561 },
];

// Haversine, same as sonic-back-end/src/utils/haversine.ts
export const distanceKm = (a, b) => {
  const R = 6371, rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(x)) * 10) / 10;
};

// Stylised map position (percent of the map box) for a real coordinate, so pins sit in believable places.
export const toXY = (p) => ({
  x: Math.max(8, Math.min(92, 8 + ((p.lng - 3.33) / (3.5 - 3.33)) * 84)),
  y: Math.max(10, Math.min(88, 88 - ((p.lat - 6.4) / (6.63 - 6.4)) * 78)),
});

// ---- Movers (Driver rows as the user app sees them: GET /user/get-driver-detail, order driver block) ----
export const MOVERS = [
  { public_id: "demo-driver-1", first_name: "Tunde", last_name: "Adeyemi", phone: "+2348054410021", picture: "", rating: 4.9, trips: 812, vehicle: { plate_number: "LSD-482-KJ", type: "bike", color: "Black" } },
  { public_id: "demo-driver-2", first_name: "Chidi", last_name: "Okafor", phone: "+2348064410032", picture: "", rating: 4.8, trips: 640, vehicle: { plate_number: "KJA-317-EE", type: "bike", color: "Red" } },
  { public_id: "demo-driver-3", first_name: "Amina", last_name: "Bello", phone: "+2348074410043", picture: "", rating: 4.9, trips: 1203, vehicle: { plate_number: "APP-905-GG", type: "car", color: "Silver" } },
  { public_id: "demo-driver-4", first_name: "Segun", last_name: "Ajayi", phone: "+2348084410054", picture: "", rating: 4.7, trips: 305, vehicle: { plate_number: "EKY-660-LT", type: "bike", color: "Blue" } },
];
export const moverName = (m) => (m ? `${m.first_name} ${m.last_name}`.trim() : "");

// ---- Business partners (Vendor + VendorAddress + VendorStoreHours) ----
const MENUS = {
  restaurant: [
    ["Rice and mains", [["Jollof Rice & Chicken", 3500, "Smoky party jollof with grilled chicken"], ["Fried Rice & Turkey", 4200, "Mixed veg fried rice, peppered turkey"], ["Pounded Yam & Egusi", 4200, "With assorted meat"], ["Pepper Soup", 3000, "Catfish or goat meat", { spicy: true }]]],
    ["Grill", [["Suya Platter", 4500, "Beef suya, onions, yaji", { spicy: true }], ["Grilled Chicken Wrap", 2800, "Toasted wrap with slaw"], ["Beef Burger", 3600, "Double patty, cheese, fries"], ["Chicken Wings (6pc)", 3200, "Peppered or BBQ"]]],
    ["Sides and drinks", [["Fried Plantain", 800, "Dodo"], ["Moi Moi", 700, "Steamed bean pudding", { veg: true }], ["Chapman", 1200, "Classic Nigerian cocktail, no alcohol", { veg: true }], ["Zobo", 700, "Hibiscus drink", { veg: true, vegan: true }]]],
  ],
  pharmacy: [["Pain and fever", [["Paracetamol 500mg (20)", 600, "Pain and fever relief"], ["Ibuprofen 400mg (10)", 900, "Anti-inflammatory"]]], ["Wellness", [["Vitamin C 1000mg (30)", 2500, "Immune support"], ["Multivitamin (60)", 4800, "Daily multivitamin"], ["Hand sanitizer 250ml", 1200, "Alcohol based"]]], ["First aid", [["Plasters (box of 40)", 700, ""], ["Digital thermometer", 3500, ""]]]],
  shop: [["Clothing", [["Cotton T-shirt", 6500, "Unisex, assorted sizes"], ["Denim jeans", 14500, ""]]], ["Home", [["Scented candle", 4800, ""], ["Bath towel set", 9500, ""]]]],
  grocery: [["Staples", [["Rice (5kg)", 9500, "Long grain"], ["Eggs (crate)", 3800, "30 eggs"], ["Tomatoes (basket)", 2500, "Fresh"], ["Vegetable oil 3L", 6800, ""]]], ["Fresh", [["Bananas (bunch)", 1200, ""], ["Chicken (1kg)", 4200, ""], ["Fresh pepper mix", 1500, ""]]]],
  gadget: [["Accessories", [["Phone charger 20W", 6500, "USB-C, fast charging"], ["Wireless earbuds", 18500, ""], ["Power bank 10,000mAh", 14000, ""]]], ["Smart devices", [["Smart watch", 32000, ""], ["Bluetooth speaker", 21000, ""]]]],
  flowers: [["Bouquets", [["Red roses (12 stems)", 12500, "Wrapped bouquet"], ["Mixed seasonal bouquet", 9800, ""], ["Birthday gift box", 15500, "Flowers, chocolate, card"]]], ["Plants", [["Peace lily", 7500, ""]]]],
  baby: [["Care", [["Diapers size 3 (40)", 9800, ""], ["Baby wipes (3 packs)", 3600, ""], ["Baby lotion 300ml", 3200, ""]]], ["Feeding", [["Infant formula 400g", 8200, ""], ["Feeding bottle set", 5400, ""]]]],
  personal_care: [["Skin", [["Face wash 150ml", 4500, ""], ["Moisturiser SPF 30", 7800, ""]]], ["Hair and body", [["Shampoo 400ml", 3800, ""], ["Body lotion 500ml", 5200, ""]]]],
  beverages: [["Juices", [["Orange juice 1L", 2200, "", { veg: true, vegan: true }], ["Smoothie (large)", 3200, "", { veg: true }]]], ["Soft drinks and water", [["Water 75cl (12 pack)", 2400, ""], ["Cola 50cl (12 pack)", 4200, ""]]]],
  other: [["Popular", [["Pet food 2kg", 7800, ""], ["Notebook set (5)", 3400, ""], ["Paperback novel", 5500, ""]]]],
};

const hoursFor = (closeLate = false) =>
  ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].map((day) => ({ day, is_open: true, open_time: "08:00", close_time: closeLate ? "23:00" : "21:00" }));

let pid = 0;
export const PARTNERS = [];
Object.entries(TEMPLATES).forEach(([type, list]) => {
  list.forEach((t, i) => {
    const id = `vendor-${type}-${i + 1}`;
    const closed = type === "pharmacy" && i === 2 ? false : false;
    PARTNERS.push({
      id, name: t.name, description: t.description, business_type: type, additional_business_types: type === "restaurant" && i === 0 ? ["beverages"] : [],
      logo_url: null, phone: t.phone, address: t.address, latitude: t.lat, longitude: t.lng, landmark_address: t.address.split(",")[0],
      is_open: !(type === "flowers" && i === 2) && !(type === "baby" && i === 1), is_accepting_orders: true,
      rating: [4.8, 4.5, 4.2, 4.7, 4.4, null][(pid++) % 6], review_count: [212, 88, 41, 130, 19, 0][pid % 6],
      minimum_order: type === "restaurant" ? 1200 : type === "grocery" ? 2000 : 500, max_orders_per_hour: 20, store_hours: hoursFor(type === "pharmacy"), created_at: "2026-02-01T09:00:00.000Z",
      opens_at: "8:00 AM",
    });
  });
});

// Menus: MenuCategory + MenuItem. Restaurants share the demo-data items; other types use short samples.
export const menuFor = (partner) => {
  const src = MENUS[partner.business_type] || MENUS.other;
  return src.map(([name, items], ci) => ({
    id: `${partner.id}-cat-${ci + 1}`, name, description: null, image_url: null, display_order: ci,
    items: items.map(([n, price, d, f = {}], ii) => ({
      id: `${partner.id}-item-${ci + 1}-${ii + 1}`, name: n, description: d || null, price, image_url: null, in_stock: !(partner.business_type === "restaurant" && n === "Pepper Soup" && partner.name.startsWith("The Grill")),
      preparation_time_minutes: partner.business_type === "restaurant" ? 15 + ii * 3 : 10, calories: null, is_vegetarian: !!f.veg, is_vegan: !!f.vegan, is_gluten_free: false, is_spicy: !!f.spicy, spice_level: f.spicy ? "hot" : null,
      allergens: null, variants: null, add_ons: partner.business_type === "restaurant" && ii < 2 && ci < 2 ? [{ name: "Extra portion", price: 1000 }, { name: "Extra pepper", price: 0 }] : null,
    })),
  }));
};

// ---- Saved data (DEMO_* in src/demo/demo-data.ts) ----
export const SENDER_ADDRESSES = [
  { id: 900001, public_id: "demo-sender-1", sender_label: "Home", sender_name: "Adaeze Nwosu", sender_phone: "+2348035550142", pickup_address: "14 Fola Osibo Street, Lekki Phase 1, Lagos", landmark_address: "Close to Shoprite", location: { latitude: 6.4474, longitude: 3.4647 } },
  { id: 900002, public_id: "demo-sender-2", sender_label: "Work", sender_name: "Adaeze Nwosu", sender_phone: "+2348035550142", pickup_address: "27 Adeola Odeku Street, Victoria Island, Lagos", landmark_address: "Next to Silverbird Galleria", location: { latitude: 6.4281, longitude: 3.4219 } },
];
export const RECEIVER_ADDRESSES = [
  { id: 900001, public_id: "demo-receiver-1", receiver_label: "Sister", receiver_name: "Ngozi Eze", receiver_phone: "+2348055550173", dropoff_address: "12 Akin Adesola Street, Victoria Island, Lagos", landmark_address: "Near Eko Hotel", location: { latitude: 6.4289, longitude: 3.4201 } },
];
export const CARDS = [
  { id: "demo-card-1", first_6digit: "539983", last_4digit: "4172", issuer: "GTBANK Mastercard Debit Card", country: "NG", type: "MASTERCARD", expiry: "09/28", is_default: true },
];
export const VOUCHERS = [{ id: "demo-uservoucher-1", voucher_id: "demo-voucher-1", remaining: 1000, name: "sonic-welcome-voucher", expires_at: new Date(Date.now() + 24 * 864e5).toISOString() }];
export const FAQS = [
  { category: "General", question: "What is Sonic Mega Logistics?", answer: "Sonic Mega Logistics is a fast and reliable delivery platform that connects customers with business partners and movers for quick orders and parcel delivery." },
  { category: "General", question: "Is Sonic available in my area?", answer: "Sonic currently operates in Lagos. You can check availability by entering your address in the app." },
  { category: "Account", question: "How do I reset my password?", answer: "On the login screen, tap Forgot password, enter your email, and follow the link we send you." },
  { category: "Account", question: "Can I use multiple payment methods?", answer: "Yes. Add more than one card in Account, then Cards." },
  { category: "Orders", question: "How long does delivery take?", answer: "Delivery typically takes 30 to 60 minutes depending on distance and how long the business partner needs to prepare your order." },
  { category: "Orders", question: "Can I track my order in real time?", answer: "Yes. Once your order is confirmed you can follow your mover on the map in the app." },
  { category: "Orders", question: "What if my order is late?", answer: "If your order is significantly delayed, report a problem from the order screen. We may offer a refund or credit." },
  { category: "Payments", question: "What is the service fee?", answer: "A flat fee on every order that helps run the platform. You see it before you pay." },
  { category: "Payments", question: "How does my welcome voucher work?", answer: "It is applied automatically at checkout. On business partner orders it reduces the items total. On parcels it reduces the delivery fee. It never covers the service fee." },
];
export const CONTACT_INFO = { phone: null, email: "support@sonicmega.com", business_hours: "8am – 8pm, every day", whatsapp: "+234 704 416 4669" };

// ---- Orders (Order + OrderItem + Payment, as exposed by src/demo/demo-handlers.ts) ----
const iso = (d) => (d ? new Date(d).toISOString() : null);
const minAgo = (m) => new Date(Date.now() - m * 60000).toISOString();
const dayAgo = (d, h = 13) => { const x = new Date(); x.setDate(x.getDate() - d); x.setHours(h, 12, 0, 0); return x.toISOString(); };
const P = (id) => PARTNERS.find((p) => p.id === id);
const partnerOf = (type, i) => PARTNERS.find((p) => p.id === `vendor-${type}-${i}`);

const baseOrder = (n) => ({
  id: 900000 + n, order_id: `demo-order-${String(n).padStart(4, "0")}`, order_number: `SNC-${17400 + n}`, order_type: "VENDOR", order_status: "DELIVERED",
  dispatch_status: "IDLE", payment_status: "PAID", is_pickup: false, delivery_address: HOME_PLACE.address, landmark: HOME_PLACE.landmark, drop: { lat: HOME_PLACE.lat, lng: HOME_PLACE.lng },
  items: [], subtotal: 0, delivery_fee: 0, service_fee: 450, vat: 0, discount: 0, total: 0, amount_paid: 0, verification_code: null, prep_time_minutes: 20, vendor_id: null, driver_id: null,
  created_at: null, accepted_at: null, preparing_at: null, ready_at: null, picked_up_at: null, delivered_at: null, is_reviewed: false, cancel_by: null, cancel_reason: null, proof_delivery: null,
  refund_amount: null, package: null, sender: null, receiver: null, distance_km: null, eta_minutes: null, voucher_applied: 0, payment_method: "Card ending 4172", offer_price: null, next_at: null,
});

export const mkItems = (n, list) => list.map(([name, qty, unit], i) => ({ id: `item-${n}-${i + 1}`, name, quantity: qty, unit_price: unit, total_price: unit * qty, add_ons: null, special_instructions: null }));

export const totalsOf = (o) => {
  const subtotal = o.items.reduce((a, b) => a + b.total_price, 0);
  const vat = o.order_type === "VENDOR" ? Math.round(subtotal * 0.075) : 0;
  const total = subtotal + o.delivery_fee + o.service_fee + vat - o.discount;
  return { subtotal, vat, total };
};

function seed(n, over) {
  const o = { ...baseOrder(n), ...over };
  if (o.order_type === "VENDOR") Object.assign(o, totalsOf(o));
  else { o.subtotal = 0; o.total = o.delivery_fee + o.service_fee - o.discount; }
  o.amount_paid = o.payment_status === "UNPAID" ? 0 : o.total;
  return o;
}

export function seedOrders() {
  const a = partnerOf("restaurant", 1), b = partnerOf("restaurant", 2), c = partnerOf("grocery", 1), d = partnerOf("baby", 1), e = partnerOf("restaurant", 3);
  const L = [
    // Live partner orders: placed, being prepared, on the way (as in src/demo/demo-data.ts SPECS)
    seed(1, { order_status: "PREPARING", vendor_id: a.id, created_at: minAgo(9), accepted_at: minAgo(6), preparing_at: minAgo(4), items: mkItems(1, [["Jollof Rice & Chicken", 1, 3500], ["Moi Moi", 2, 700]]), delivery_fee: 1700, distance_km: 3.2, eta_minutes: 32, verification_code: null }),
    seed(2, { order_status: "IN_TRANSIT", vendor_id: e.id, driver_id: "demo-driver-1", created_at: minAgo(42), accepted_at: minAgo(40), preparing_at: minAgo(37), ready_at: minAgo(22), picked_up_at: minAgo(14), items: mkItems(2, [["Suya Platter", 1, 4500], ["Chapman", 2, 1200]]), delivery_fee: 2200, distance_km: 4.6, eta_minutes: 9, verification_code: "4821" }),
    // History
    seed(3, { order_status: "DELIVERED", vendor_id: a.id, driver_id: "demo-driver-1", created_at: dayAgo(1, 13), accepted_at: dayAgo(1, 13), preparing_at: dayAgo(1, 13), ready_at: dayAgo(1, 13), picked_up_at: dayAgo(1, 13), delivered_at: dayAgo(1, 14), items: mkItems(3, [["Jollof Rice & Chicken", 2, 3500], ["Fried Plantain", 1, 800], ["Chapman", 2, 1200]]), delivery_fee: 1700, distance_km: 3.2, verification_code: "7310", proof_delivery: "photo" }),
    seed(4, { order_type: "PACKAGE", order_status: "DELIVERED", driver_id: "demo-driver-3", created_at: dayAgo(5, 11), picked_up_at: dayAgo(5, 11), delivered_at: dayAgo(5, 12), delivery_fee: 2400, service_fee: 450, distance_km: 7.9, verification_code: "2094", is_reviewed: true,
      package: { category: "Package", size: "Fits in a Laptop Bag", description: "Documents envelope", is_asuranced: false, offer_price: 2400 }, sender: { name: "Adaeze Nwosu", phone: "+2348035550142", address: "3 Marina Road, Lagos Island" }, receiver: { name: "Chinedu Okoro", phone: "+2348066650184", address: "31 Allen Avenue, Ikeja, Lagos" }, drop: { lat: 6.6018, lng: 3.3515 }, pick: { lat: 6.4531, lng: 3.3958 }, delivery_address: "9 Sample Close, Ikeja, Lagos" }),
    seed(5, { order_status: "DELIVERED", vendor_id: c.id, driver_id: "demo-driver-3", created_at: dayAgo(12, 17), delivered_at: dayAgo(12, 18), items: mkItems(5, [["Rice (5kg)", 1, 9500], ["Eggs (crate)", 1, 3800], ["Tomatoes (basket)", 1, 2500]]), delivery_fee: 2200, distance_km: 4.6, verification_code: "5532", is_reviewed: true }),
    seed(6, { order_status: "CANCELLED", payment_status: "REFUNDED", vendor_id: b.id, created_at: dayAgo(9, 20), items: mkItems(6, [["Grilled Chicken Wrap", 2, 2800]]), delivery_fee: 1700, cancel_by: "USER", cancel_reason: "Changed my mind", refund_amount: 7900 }),
    seed(7, { order_status: "DELIVERED", is_pickup: true, vendor_id: a.id, created_at: dayAgo(16, 14), delivered_at: dayAgo(16, 15), items: mkItems(7, [["Pounded Yam & Egusi", 1, 4200], ["Zobo", 1, 700]]), delivery_fee: 0, verification_code: "9917", is_reviewed: true }),
    seed(8, { order_type: "PACKAGE", order_status: "DELIVERED", driver_id: "demo-driver-2", created_at: dayAgo(21, 15), delivered_at: dayAgo(21, 16), delivery_fee: 3100, distance_km: 9.8, verification_code: "6620", is_reviewed: false, proof_delivery: "photo",
      package: { category: "Package", size: "Fits in a Box", description: "Birthday gift box", is_asuranced: true, offer_price: 3100 }, sender: { name: "Adaeze Nwosu", phone: "+2348035550142", address: "17 Opebi Road, Ikeja" }, receiver: { name: "Ada Okoye", phone: "+2348000000305", address: "14 Fola Osibo Street, Lekki Phase 1, Lagos" }, pick: { lat: 6.5944, lng: 3.3561 }, drop: { lat: 6.4474, lng: 3.4647 } }),
    seed(9, { order_status: "DELIVERED", vendor_id: d.id, driver_id: "demo-driver-1", created_at: dayAgo(26, 12), delivered_at: dayAgo(26, 13), items: mkItems(9, [["Diapers size 3 (40)", 1, 9800], ["Baby wipes (3 packs)", 1, 3600]]), delivery_fee: 1950, discount: 1000, distance_km: 3.9, verification_code: "1042", voucher_applied: 1000, is_reviewed: true }),
  ];
  return L;
}

export const NOTIFICATIONS = () => [
  { id: "demo-notif-6", type: "BROADCAST", title: "Your order is being prepared", message: "Mama's Kitchen is preparing order SNC-18401.", is_read: false, order_id: "demo-order-0001", created_at: minAgo(4) },
  { id: "demo-notif-7", type: "BROADCAST", title: "Your order is on the way", message: "Tunde has picked up order SNC-18402 and is on the way.", is_read: false, order_id: "demo-order-0002", created_at: minAgo(14) },
  { id: "demo-notif-1", type: "DELIVERED", title: "Order delivered", message: "Your order SNC-18403 from Mama's Kitchen has been delivered. Enjoy!", is_read: true, order_id: "demo-order-0003", created_at: dayAgo(1, 14) },
  { id: "demo-notif-4", type: "BROADCAST", title: "Order cancelled", message: "Your order SNC-18406 was cancelled and your payment has been refunded.", is_read: true, order_id: "demo-order-0006", created_at: dayAgo(9, 20) },
  { id: "demo-notif-8", type: "BROADCAST", title: "Welcome voucher unlocked", message: "You have ₦1,000 off your first order. It applies automatically at checkout.", is_read: true, order_id: null, created_at: dayAgo(40, 9) },
];

export const REFERRAL = { code: "ADAE7K2Q", history: [{ id: 900001, referee_id: 900101, referee_name: "Ada Okoye", status: "EARNED", created_at: dayAgo(14, 10) }, { id: 900002, referee_id: 900102, referee_name: "Bola Ahmed", status: "EARNED", created_at: dayAgo(6, 10) }, { id: 900003, referee_id: 900103, referee_name: "Kemi Lawal", status: "PENDING", created_at: dayAgo(1, 10) }] };

export const USER = { id: "demo-user-1", first_name: "Adaeze", last_name: "Nwosu", email: "adaeze.nwosu@gmail.com", phone: "+2348035550142", picture: null, welcome_voucher_used: false, provider: "CREDENTIALS", is_verified: true, created_at: dayAgo(40, 9) };

export const defaultState = () => ({
  session: { onboarded: false, loggedIn: false, pending: null },
  user: structuredClone(USER),
  permissions: { location: "prompt", notifications: "prompt" },
  orders: seedOrders(),
  senderAddresses: structuredClone(SENDER_ADDRESSES),
  receiverAddresses: structuredClone(RECEIVER_ADDRESSES),
  cards: structuredClone(CARDS),
  vouchers: structuredClone(VOUCHERS),
  notifications: NOTIFICATIONS(),
  referral: structuredClone(REFERRAL),
  favorites: ["vendor-restaurant-1", "vendor-grocery-1"],
  recentPlaces: [PLACES[1], PLACES[4]],
  cart: null, // { vendor_id, items: [{item, qty, add_ons, note}] }
  draft: { send: null, checkout: null },
  pending: { package: null }, // package order being searched
  bids: {},
  chat: {},
  chatUnread: {},
  tickets: [],
  settings: { push_orders: true, push_offers: true, push_news: false },
  demo: { speed: "normal" },
});

// Demo-panel scenarios (the backend demo account shows the "returning" case).
export const SCENARIOS = {
  fresh: (s) => s,
  new_user: (s) => ({ ...s, session: { onboarded: true, loggedIn: true }, orders: [], notifications: NOTIFICATIONS().slice(-1), senderAddresses: [], receiverAddresses: [], cards: [], referral: { code: "ADAE7K2Q", history: [] }, favorites: [], recentPlaces: [] }),
  returning: (s) => ({ ...s, session: { onboarded: true, loggedIn: true } }),
  no_voucher: (s) => ({ ...s, session: { onboarded: true, loggedIn: true }, vouchers: [] }),
  live_orders: (s) => ({ ...s, session: { onboarded: true, loggedIn: true } }),
};
