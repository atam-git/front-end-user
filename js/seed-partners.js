// Business partner templates, copied from sonic-back-end/src/seed/data/vendor-templates.ts (names, descriptions, addresses, phones, coordinates).
// Keys are the backend BusinessType enum values.
export const TEMPLATES = { "restaurant": [
  { "name": "Mama's Kitchen", "description": "Authentic Nigerian cuisine with a modern twist", "address": "15 Admiralty Way, Lekki Phase 1, Lagos", "phone": "+234 803 123 4501", "lat": 6.4474, "lng": 3.4647 },
  { "name": "The Grill House", "description": "Premium steaks and grilled specialties", "address": "28 Adeola Odeku Street, Victoria Island, Lagos", "phone": "+234 803 123 4502", "lat": 6.4281, "lng": 3.4219 },
  { "name": "Spice Garden", "description": "Asian fusion restaurant with delivery", "address": "42 Opebi Road, Ikeja, Lagos", "phone": "+234 803 123 4503", "lat": 6.5967, "lng": 3.3547 } ], "pharmacy": [
  { "name": "HealthPlus Pharmacy", "description": "Your trusted neighborhood pharmacy", "address": "10 Allen Avenue, Ikeja, Lagos", "phone": "+234 803 123 4504", "lat": 6.6018, "lng": 3.3515 },
  { "name": "MediCare Drugstore", "description": "Quality medications and health products", "address": "5 Ajose Adeogun Street, Victoria Island, Lagos", "phone": "+234 803 123 4505", "lat": 6.4312, "lng": 3.4178 },
  { "name": "Wellness Pharmacy", "description": "24/7 pharmaceutical services", "address": "33 Admiralty Way, Lekki Phase 1, Lagos", "phone": "+234 803 123 4506", "lat": 6.4456, "lng": 3.4621 } ], "shop": [
  { "name": "Fashion Hub", "description": "Trendy clothing and accessories", "address": "20 Bode Thomas Street, Surulere, Lagos", "phone": "+234 803 123 4507", "lat": 6.4969, "lng": 3.3534 },
  { "name": "Tech Store Lagos", "description": "Latest gadgets and electronics", "address": "12 Adeola Hopewell Street, Victoria Island, Lagos", "phone": "+234 803 123 4508", "lat": 6.4334, "lng": 3.4156 },
  { "name": "Home & Living", "description": "Furniture and home decor", "address": "8 Ligali Ayorinde Street, Victoria Island, Lagos", "phone": "+234 803 123 4509", "lat": 6.4267, "lng": 3.4223 } ], "grocery": [
  { "name": "Fresh Market", "description": "Fresh produce and groceries daily", "address": "25 Awolowo Road, Ikoyi, Lagos", "phone": "+234 803 123 4510", "lat": 6.4541, "lng": 3.4321 },
  { "name": "SuperMart Express", "description": "Quick grocery delivery service", "address": "18 Admiralty Way, Lekki Phase 1, Lagos", "phone": "+234 803 123 4511", "lat": 6.4423, "lng": 3.4653 },
  { "name": "Organic Foods Store", "description": "Organic and healthy food options", "address": "7 Glover Road, Ikoyi, Lagos", "phone": "+234 803 123 4512", "lat": 6.4523, "lng": 3.4298 } ], "gadget": [
  { "name": "TechZone Electronics", "description": "Latest smartphones, laptops, and accessories", "address": "45 Computer Village, Ikeja, Lagos", "phone": "+234 803 123 4516", "lat": 6.6125, "lng": 3.3569 },
  { "name": "Digital World", "description": "Gaming consoles, smart devices, and tech gadgets", "address": "30 Admiralty Way, Lekki Phase 1, Lagos", "phone": "+234 803 123 4517", "lat": 6.4345, "lng": 3.4733 },
  { "name": "Smart Gadgets Hub", "description": "Wearables, drones, and innovative tech products", "address": "16 Adeola Odeku Street, Victoria Island, Lagos", "phone": "+234 803 123 4518", "lat": 6.4298, "lng": 3.4189 } ], "flowers": [
  { "name": "Bloom & Petals", "description": "Fresh flowers for every occasion", "address": "12 Akin Adesola Street, Victoria Island, Lagos", "phone": "+234 803 123 4519", "lat": 6.4289, "lng": 3.4201 },
  { "name": "Rose Garden Florist", "description": "Beautiful bouquets and floral arrangements", "address": "8 Admiralty Way, Lekki Phase 1, Lagos", "phone": "+234 803 123 4520", "lat": 6.4474, "lng": 3.4647 },
  { "name": "Floral Paradise", "description": "Wedding flowers and event decorations", "address": "22 Awolowo Road, Ikoyi, Lagos", "phone": "+234 803 123 4521", "lat": 6.4567, "lng": 3.4345 } ], "baby": [
  { "name": "Little Angels Baby Store", "description": "Everything for your little one", "address": "35 Opebi Road, Ikeja, Lagos", "phone": "+234 803 123 4522", "lat": 6.5967, "lng": 3.3547 },
  { "name": "Baby Bliss", "description": "Premium baby products and essentials", "address": "19 Admiralty Way, Lekki Phase 1, Lagos", "phone": "+234 803 123 4523", "lat": 6.4423, "lng": 3.4653 },
  { "name": "Tiny Tots Shop", "description": "Baby clothing, toys, and accessories", "address": "11 Adeola Odeku Street, Victoria Island, Lagos", "phone": "+234 803 123 4524", "lat": 6.4281, "lng": 3.4219 } ], "personal_care": [
  { "name": "Beauty Essentials", "description": "Cosmetics, skincare, and beauty products", "address": "27 Bode Thomas Street, Surulere, Lagos", "phone": "+234 803 123 4525", "lat": 6.4969, "lng": 3.3534 },
  { "name": "Glow & Shine", "description": "Premium beauty and personal care items", "address": "14 Admiralty Way, Lekki Phase 1, Lagos", "phone": "+234 803 123 4526", "lat": 6.4456, "lng": 3.4621 },
  { "name": "Fresh & Clean", "description": "Hygiene products and personal care essentials", "address": "9 Ajose Adeogun Street, Victoria Island, Lagos", "phone": "+234 803 123 4527", "lat": 6.4312, "lng": 3.4178 } ], "beverages": [
  { "name": "Drink Hub", "description": "Soft drinks, juices, and beverages", "address": "31 Allen Avenue, Ikeja, Lagos", "phone": "+234 803 123 4528", "lat": 6.6018, "lng": 3.3515 },
  { "name": "Juice Bar Express", "description": "Fresh juices and healthy drinks", "address": "17 Admiralty Way, Lekki Phase 1, Lagos", "phone": "+234 803 123 4529", "lat": 6.4474, "lng": 3.4647 },
  { "name": "Beverage World", "description": "Wide selection of drinks and refreshments", "address": "23 Adeola Odeku Street, Victoria Island, Lagos", "phone": "+234 803 123 4530", "lat": 6.4298, "lng": 3.4189 } ], "other": [
  { "name": "Quick Services", "description": "General delivery and courier services", "address": "14 Ogudu Road, Ojota, Lagos", "phone": "+234 803 123 4513", "lat": 6.5774, "lng": 3.3903 },
  { "name": "Pet Supplies Plus", "description": "Everything for your furry friends", "address": "22 Fola Osibo Street, Lekki Phase 1, Lagos", "phone": "+234 803 123 4514", "lat": 6.4423, "lng": 3.4653 },
  { "name": "Book Haven", "description": "Books, stationery, and educational materials", "address": "9 Akin Adesola Street, Victoria Island, Lagos", "phone": "+234 803 123 4515", "lat": 6.4289, "lng": 3.4201 } ]
};
