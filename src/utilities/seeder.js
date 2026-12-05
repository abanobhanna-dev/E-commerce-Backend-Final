import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import slugify from "slugify";

import { dbConnection } from "../../database/dbConnection.js";
import { categoryModel } from "../../database/models/category.model.js";
import { subCategoryModel } from "../../database/models/subCategory.model.js";
import { brandModel } from "../../database/models/brand.model.js";
import { productModel } from "../../database/models/product.model.js";
import { couponModel } from "../../database/models/coupon.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const makeSlug = (text) => slugify(text, { lower: true, trim: true });
const defaultOwnerId = new mongoose.Types.ObjectId("65f000000000000000000001");

const categoriesData = [
  {
    name: "Electronics",
    slug: makeSlug("Electronics"),
    image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800",
  },
  {
    name: "Fashion & Apparel",
    slug: makeSlug("Fashion & Apparel"),
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800",
  },
  {
    name: "Home & Living",
    slug: makeSlug("Home & Living"),
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
  },
  {
    name: "Sports & Fitness",
    slug: makeSlug("Sports & Fitness"),
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800",
  },
  {
    name: "Beauty & Personal Care",
    slug: makeSlug("Beauty & Personal Care"),
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800",
  },
  {
    name: "Books & Stationery",
    slug: makeSlug("Books & Stationery"),
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800",
  },
];

const brandsData = [
  {
    name: "Samsung",
    logo: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400",
  },
  {
    name: "Apple",
    logo: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=400",
  },
  {
    name: "Sony",
    logo: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
  },
  {
    name: "Dell",
    logo: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400",
  },
  {
    name: "Nike",
    logo: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400",
  },
  {
    name: "Adidas",
    logo: "https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=400",
  },
  {
    name: "Zara",
    logo: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400",
  },
  {
    name: "IKEA",
    logo: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400",
  },
  {
    name: "LOreal",
    logo: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400",
  },
  {
    name: "Logitech",
    logo: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400",
  },
];

const subCategoriesInput = [
  { name: "Smartphones", categoryName: "Electronics" },
  { name: "Laptops & Computers", categoryName: "Electronics" },
  { name: "Audio & Gaming", categoryName: "Electronics" },
  { name: "Men Clothing", categoryName: "Fashion & Apparel" },
  { name: "Women Clothing", categoryName: "Fashion & Apparel" },
  { name: "Modern Furniture", categoryName: "Home & Living" },
  { name: "Kitchen & Decor", categoryName: "Home & Living" },
  { name: "Athletic Footwear", categoryName: "Sports & Fitness" },
  { name: "Gym Equipment", categoryName: "Sports & Fitness" },
  { name: "Skincare & Grooming", categoryName: "Beauty & Personal Care" },
];

const couponsData = [
  { code: "WELCOME10", discount: 10, expires: new Date("2027-12-31") },
  { code: "GRAD20", discount: 20, expires: new Date("2027-08-31") },
  { code: "FLASH25", discount: 25, expires: new Date("2027-06-30") },
  { code: "VIP30", discount: 30, expires: new Date("2027-10-15") },
  { code: "SAVE15", discount: 15, expires: new Date("2027-09-01") },
];

const rawProducts = [
  // --- Electronics: Smartphones ---
  {
    title: "Samsung Galaxy S24 Ultra 5G",
    desc: "Flagship smartphone with titanium frame, AMOLED display, and pro-grade quad camera system.",
    price: 1199,
    disc: 1049,
    rate: 4.9,
    count: 85,
    stock: 30,
    sold: 25,
    cat: "Electronics",
    sub: "Smartphones",
    brand: "Samsung",
    img: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800",
  },
  {
    title: "Samsung Galaxy S24 Plus 256GB",
    desc: "High-speed smartphone with bright QHD display, fast charging, and AI camera tools.",
    price: 999,
    disc: 879,
    rate: 4.7,
    count: 44,
    stock: 35,
    sold: 19,
    cat: "Electronics",
    sub: "Smartphones",
    brand: "Samsung",
    img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800",
  },
  {
    title: "Samsung Galaxy A55 5G Dual SIM",
    desc: "Mid-range powerhouse with smooth 120Hz display, long battery life, and water resistance.",
    price: 449,
    disc: 389,
    rate: 4.5,
    count: 62,
    stock: 50,
    sold: 33,
    cat: "Electronics",
    sub: "Smartphones",
    brand: "Samsung",
    img: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800",
  },
  {
    title: "Samsung Galaxy Z Flip 6 Foldable",
    desc: "Compact foldable smartphone with flex window cover screen and flagship processor.",
    price: 1099,
    disc: 949,
    rate: 4.6,
    count: 31,
    stock: 18,
    sold: 12,
    cat: "Electronics",
    sub: "Smartphones",
    brand: "Samsung",
    img: "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=800",
  },
  {
    title: "Apple iPhone 16 Pro Max 256GB",
    desc: "Pro titanium smartphone with A18 Pro chip, 4K video recording, and all-day battery.",
    price: 1299,
    disc: 1199,
    rate: 4.9,
    count: 94,
    stock: 22,
    sold: 41,
    cat: "Electronics",
    sub: "Smartphones",
    brand: "Apple",
    img: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800",
  },
  {
    title: "Apple iPhone 16 Standard 128GB",
    desc: "Sleek aluminum iPhone with vibrant OLED screen, action button, and dual camera.",
    price: 899,
    disc: 829,
    rate: 4.8,
    count: 57,
    stock: 40,
    sold: 29,
    cat: "Electronics",
    sub: "Smartphones",
    brand: "Apple",
    img: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800",
  },
  {
    title: "Apple iPhone 15 Plus Blue Edition",
    desc: "Large-screen iPhone offering extended battery life, Dynamic Island, and USB-C charging.",
    price: 799,
    disc: 719,
    rate: 4.7,
    count: 48,
    stock: 28,
    sold: 24,
    cat: "Electronics",
    sub: "Smartphones",
    brand: "Apple",
    img: "https://images.unsplash.com/photo-1512054502232-10a0a035d672?w=800",
  },
  {
    title: "Sony Xperia 1 VI Flagship Phone",
    desc: "Creator-focused smartphone with ZEISS optics, 4K HDR OLED display, and pro audio.",
    price: 1149,
    disc: 999,
    rate: 4.5,
    count: 19,
    stock: 15,
    sold: 8,
    cat: "Electronics",
    sub: "Smartphones",
    brand: "Sony",
    img: "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800",
  },

  // --- Electronics: Laptops & Computers ---
  {
    title: "Apple MacBook Air M3 13-Inch",
    desc: "Ultra-thin laptop engineered for silent performance, fast coding, and 18-hour battery.",
    price: 1099,
    disc: 979,
    rate: 4.9,
    count: 72,
    stock: 25,
    sold: 31,
    cat: "Electronics",
    sub: "Laptops & Computers",
    brand: "Apple",
    img: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
  },
  {
    title: "Apple MacBook Pro 14 M3 Pro",
    desc: "Workstation laptop with Liquid Retina XDR display, active cooling, and studio mics.",
    price: 1999,
    disc: 1829,
    rate: 4.9,
    count: 49,
    stock: 14,
    sold: 17,
    cat: "Electronics",
    sub: "Laptops & Computers",
    brand: "Apple",
    img: "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800",
  },
  {
    title: "Dell XPS 15 OLED Developer Laptop",
    desc: "Premium aluminum laptop with Intel Core i7, 32GB RAM, and color-accurate OLED screen.",
    price: 1699,
    disc: 1499,
    rate: 4.7,
    count: 38,
    stock: 20,
    sold: 15,
    cat: "Electronics",
    sub: "Laptops & Computers",
    brand: "Dell",
    img: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800",
  },
  {
    title: "Dell Inspiron 16 Plus Productivity",
    desc: "Large-display laptop built for multitasking, business analytics, and smooth daily workflows.",
    price: 949,
    disc: 819,
    rate: 4.4,
    count: 29,
    stock: 32,
    sold: 18,
    cat: "Electronics",
    sub: "Laptops & Computers",
    brand: "Dell",
    img: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800",
  },
  {
    title: "Samsung Galaxy Book4 Pro 360",
    desc: "Convertible 2-in-1 touchscreen laptop with S-Pen support and vivid AMOLED panel.",
    price: 1449,
    disc: 1279,
    rate: 4.6,
    count: 22,
    stock: 16,
    sold: 11,
    cat: "Electronics",
    sub: "Laptops & Computers",
    brand: "Samsung",
    img: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800",
  },
  {
    title: "Logitech MX Master 3S Wireless Mouse",
    desc: "Ergonomic productivity mouse with quiet clicks, MagSpeed scroll wheel, and USB-C.",
    price: 99,
    disc: 84,
    rate: 4.8,
    count: 112,
    stock: 65,
    sold: 54,
    cat: "Electronics",
    sub: "Laptops & Computers",
    brand: "Logitech",
    img: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800",
  },
  {
    title: "Logitech MX Keys S Mechanical Keyboard",
    desc: "Low-profile backlit wireless keyboard designed for fast typing and multi-device switching.",
    price: 119,
    disc: 99,
    rate: 4.7,
    count: 68,
    stock: 45,
    sold: 32,
    cat: "Electronics",
    sub: "Laptops & Computers",
    brand: "Logitech",
    img: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800",
  },

  // --- Electronics: Audio & Gaming ---
  {
    title: "Sony WH-1000XM5 Noise Canceling",
    desc: "Over-ear wireless headphones with industry-leading noise cancellation and 30-hour battery.",
    price: 399,
    disc: 339,
    rate: 4.8,
    count: 91,
    stock: 40,
    sold: 47,
    cat: "Electronics",
    sub: "Audio & Gaming",
    brand: "Sony",
    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800",
  },
  {
    title: "Sony PlayStation 5 Slim Console",
    desc: "Next-gen gaming console with 1TB ultra-fast SSD, haptic DualSense controller, and 4K HDR.",
    price: 499,
    disc: 459,
    rate: 4.9,
    count: 130,
    stock: 25,
    sold: 68,
    cat: "Electronics",
    sub: "Audio & Gaming",
    brand: "Sony",
    img: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800",
  },
  {
    title: "Apple AirPods Pro 2nd Generation",
    desc: "Active noise-canceling wireless earbuds with adaptive transparency and MagSafe case.",
    price: 249,
    disc: 215,
    rate: 4.8,
    count: 105,
    stock: 55,
    sold: 61,
    cat: "Electronics",
    sub: "Audio & Gaming",
    brand: "Apple",
    img: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800",
  },
  {
    title: "Samsung Galaxy Buds3 Pro Wireless",
    desc: "Hi-Fi dual-amp wireless earbuds with adaptive ANC and comfortable ergonomic fit.",
    price: 229,
    disc: 189,
    rate: 4.5,
    count: 37,
    stock: 48,
    sold: 21,
    cat: "Electronics",
    sub: "Audio & Gaming",
    brand: "Samsung",
    img: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800",
  },
  {
    title: "Logitech G Pro X Superlight Gaming",
    desc: "Ultra-lightweight esports wireless gaming mouse with HERO 25K precision sensor.",
    price: 149,
    disc: 125,
    rate: 4.8,
    count: 79,
    stock: 38,
    sold: 42,
    cat: "Electronics",
    sub: "Audio & Gaming",
    brand: "Logitech",
    img: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800",
  },

  // --- Fashion & Apparel: Men Clothing ---
  {
    title: "Zara Olive Green Overshirt Jacket",
    desc: "Structured cotton-twill casual overshirt ideal for clean layered smart-casual outfits.",
    price: 89,
    disc: 69,
    rate: 4.6,
    count: 34,
    stock: 42,
    sold: 23,
    cat: "Fashion & Apparel",
    sub: "Men Clothing",
    brand: "Zara",
    img: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800",
  },
  {
    title: "Zara Tailored Beige Chino Trousers",
    desc: "Slim-tapered stretch cotton chinos offering clean lines and all-day wearing comfort.",
    price: 69,
    disc: 55,
    rate: 4.5,
    count: 41,
    stock: 50,
    sold: 29,
    cat: "Fashion & Apparel",
    sub: "Men Clothing",
    brand: "Zara",
    img: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800",
  },
  {
    title: "Zara Minimalist Heavyweight Hoodie",
    desc: "Soft brushed fleece pullover hoodie in neutral heather grey for everyday street style.",
    price: 65,
    disc: 49,
    rate: 4.7,
    count: 53,
    stock: 45,
    sold: 36,
    cat: "Fashion & Apparel",
    sub: "Men Clothing",
    brand: "Zara",
    img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800",
  },
  {
    title: "Nike Sportswear Club Fleece Crew",
    desc: "Classic athletic crewneck sweatshirt crafted from soft cotton-blend fleece.",
    price: 70,
    disc: 56,
    rate: 4.6,
    count: 39,
    stock: 60,
    sold: 27,
    cat: "Fashion & Apparel",
    sub: "Men Clothing",
    brand: "Nike",
    img: "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?w=800",
  },
  {
    title: "Adidas Originals 3-Stripes Track Top",
    desc: "Retro-inspired zip track jacket with ribbed cuffs and iconic sleeve detailing.",
    price: 85,
    disc: 68,
    rate: 4.7,
    count: 46,
    stock: 35,
    sold: 25,
    cat: "Fashion & Apparel",
    sub: "Men Clothing",
    brand: "Adidas",
    img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800",
  },

  // --- Fashion & Apparel: Women Clothing ---
  {
    title: "Zara Linen Blend Relaxed Blazer",
    desc: "Lightweight tailored blazer with clean lapels suitable for office and evening wear.",
    price: 119,
    disc: 95,
    rate: 4.6,
    count: 28,
    stock: 30,
    sold: 16,
    cat: "Fashion & Apparel",
    sub: "Women Clothing",
    brand: "Zara",
    img: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800",
  },
  {
    title: "Zara High-Waist Wide Leg Trousers",
    desc: "Flowy pleated trousers with flattering silhouette and breathable woven fabric.",
    price: 75,
    disc: 59,
    rate: 4.5,
    count: 33,
    stock: 38,
    sold: 21,
    cat: "Fashion & Apparel",
    sub: "Women Clothing",
    brand: "Zara",
    img: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800",
  },
  {
    title: "Nike Sportswear Phoenix Fleece",
    desc: "Oversized cozy fleece hoodie with dropped shoulders and ribbed hem finish.",
    price: 80,
    disc: 64,
    rate: 4.8,
    count: 52,
    stock: 44,
    sold: 31,
    cat: "Fashion & Apparel",
    sub: "Women Clothing",
    brand: "Nike",
    img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800",
  },
  {
    title: "Adidas Essentials Cotton Tee Dress",
    desc: "Relaxed everyday t-shirt dress made from soft organic cotton jersey.",
    price: 55,
    disc: 42,
    rate: 4.4,
    count: 24,
    stock: 48,
    sold: 19,
    cat: "Fashion & Apparel",
    sub: "Women Clothing",
    brand: "Adidas",
    img: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800",
  },

  // --- Home & Living: Modern Furniture ---
  {
    title: "IKEA Modern L-Shape Sectional Sofa",
    desc: "Spacious contemporary fabric sectional sofa with supportive cushions for modern living rooms.",
    price: 890,
    disc: 759,
    rate: 4.7,
    count: 26,
    stock: 12,
    sold: 7,
    cat: "Home & Living",
    sub: "Modern Furniture",
    brand: "IKEA",
    img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800",
  },
  {
    title: "IKEA Minimalist Oak Study Desk",
    desc: "Clean Scandinavian wooden desk with cable management tray for home office setups.",
    price: 249,
    disc: 209,
    rate: 4.6,
    count: 35,
    stock: 22,
    sold: 14,
    cat: "Home & Living",
    sub: "Modern Furniture",
    brand: "IKEA",
    img: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800",
  },
  {
    title: "IKEA Ergonomic Mesh Office Chair",
    desc: "Breathable lumbar-support desk chair engineered for long coding and study sessions.",
    price: 199,
    disc: 165,
    rate: 4.5,
    count: 47,
    stock: 28,
    sold: 21,
    cat: "Home & Living",
    sub: "Modern Furniture",
    brand: "IKEA",
    img: "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=800",
  },
  {
    title: "IKEA Velvet Accent Lounge Armchair",
    desc: "Plush accent armchair with matte black legs adding warmth to bedrooms and lounges.",
    price: 320,
    disc: 269,
    rate: 4.7,
    count: 19,
    stock: 15,
    sold: 9,
    cat: "Home & Living",
    sub: "Modern Furniture",
    brand: "IKEA",
    img: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800",
  },

  // --- Home & Living: Kitchen & Decor ---
  {
    title: "IKEA Ceramic Ambient Table Lamp",
    desc: "Warm minimalist bedside and desk lamp with matte ceramic base and soft fabric shade.",
    price: 59,
    disc: 45,
    rate: 4.6,
    count: 43,
    stock: 55,
    sold: 28,
    cat: "Home & Living",
    sub: "Kitchen & Decor",
    brand: "IKEA",
    img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800",
  },
  {
    title: "IKEA Matte Stoneware Dinnerware Set",
    desc: "16-piece scratch-resistant stoneware plates and bowls set in neutral modern tones.",
    price: 79,
    disc: 62,
    rate: 4.5,
    count: 31,
    stock: 40,
    sold: 18,
    cat: "Home & Living",
    sub: "Kitchen & Decor",
    brand: "IKEA",
    img: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=800",
  },
  {
    title: "Samsung Smart Microwave Oven 32L",
    desc: "Ceramic enamel interior microwave with quick defrost, eco mode, and sleek black glass.",
    price: 189,
    disc: 159,
    rate: 4.6,
    count: 38,
    stock: 24,
    sold: 16,
    cat: "Home & Living",
    sub: "Kitchen & Decor",
    brand: "Samsung",
    img: "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800",
  },

  // --- Sports & Fitness: Athletic Footwear ---
  {
    title: "Nike Air Max 270 Running Sneakers",
    desc: "Lightweight mesh running shoes featuring large Max Air heel unit for responsive cushioning.",
    price: 160,
    disc: 129,
    rate: 4.7,
    count: 64,
    stock: 55,
    sold: 43,
    cat: "Sports & Fitness",
    sub: "Athletic Footwear",
    brand: "Nike",
    img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
  },
  {
    title: "Nike Air Force 1 Low White Classic",
    desc: "Iconic crisp white leather court sneakers with durable rubber cupsole and timeless look.",
    price: 115,
    disc: 99,
    rate: 4.9,
    count: 140,
    stock: 70,
    sold: 89,
    cat: "Sports & Fitness",
    sub: "Athletic Footwear",
    brand: "Nike",
    img: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800",
  },
  {
    title: "Adidas Ultraboost Light Running",
    desc: "High-energy-return running shoes built with Primeknit upper and Continental rubber grip.",
    price: 180,
    disc: 145,
    rate: 4.8,
    count: 58,
    stock: 42,
    sold: 34,
    cat: "Sports & Fitness",
    sub: "Athletic Footwear",
    brand: "Adidas",
    img: "https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=800",
  },
  {
    title: "Adidas Samba OG Classic Sneakers",
    desc: "Heritage low-profile leather and suede sneakers with gum sole for everyday street style.",
    price: 110,
    disc: 95,
    rate: 4.8,
    count: 87,
    stock: 46,
    sold: 52,
    cat: "Sports & Fitness",
    sub: "Athletic Footwear",
    brand: "Adidas",
    img: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800",
  },

  // --- Sports & Fitness: Gym Equipment ---
  {
    title: "Nike Adjustable Training Dumbbell Set",
    desc: "Compact rubber-coated dumbbell pair with knurled steel grip for home strength workouts.",
    price: 129,
    disc: 105,
    rate: 4.6,
    count: 29,
    stock: 30,
    sold: 17,
    cat: "Sports & Fitness",
    sub: "Gym Equipment",
    brand: "Nike",
    img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800",
  },
  {
    title: "Adidas High-Density Non-Slip Yoga Mat",
    desc: "Extra-thick cushioned exercise mat with carrying strap for yoga, stretching, and core work.",
    price: 45,
    disc: 35,
    rate: 4.5,
    count: 42,
    stock: 65,
    sold: 31,
    cat: "Sports & Fitness",
    sub: "Gym Equipment",
    brand: "Adidas",
    img: "https://images.unsplash.com/photo-1592432678016-e910b452f9a2?w=800",
  },

  // --- Beauty & Personal Care: Skincare & Grooming ---
  {
    title: "LOreal Revitalift Hyaluronic Acid Serum",
    desc: "Hydrating daily facial serum formulated with pure hyaluronic acid to plump and smooth skin.",
    price: 32,
    disc: 25,
    rate: 4.7,
    count: 76,
    stock: 80,
    sold: 59,
    cat: "Beauty & Personal Care",
    sub: "Skincare & Grooming",
    brand: "LOreal",
    img: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800",
  },
  {
    title: "LOreal Men Expert Hydra Energetic Wash",
    desc: "Refreshing daily face cleanser enriched with vitamin C to fight fatigue and dullness.",
    price: 18,
    disc: 14,
    rate: 4.5,
    count: 51,
    stock: 90,
    sold: 44,
    cat: "Beauty & Personal Care",
    sub: "Skincare & Grooming",
    brand: "LOreal",
    img: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800",
  },
  {
    title: "LOreal Elvive Total Repair Hair Mask",
    desc: "Deep-conditioning hair treatment designed to strengthen damaged hair and restore shine.",
    price: 24,
    disc: 19,
    rate: 4.6,
    count: 63,
    stock: 75,
    sold: 48,
    cat: "Beauty & Personal Care",
    sub: "Skincare & Grooming",
    brand: "LOreal",
    img: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800",
  },
];

const seedDatabase = async () => {
  try {
    await dbConnection();

    // 1. Categories
    const savedCategories = {};
    for (const cat of categoriesData) {
      const doc = await categoryModel.findOneAndUpdate(
        { name: cat.name },
        { $setOnInsert: cat },
        { upsert: true, new: true },
      );
      savedCategories[cat.name] = doc;
    }

    // 2. Brands
    const savedBrands = {};
    for (const brand of brandsData) {
      const doc = await brandModel.findOneAndUpdate(
        { name: brand.name },
        {
          $setOnInsert: {
            name: brand.name,
            slug: makeSlug(brand.name),
            logo: brand.logo,
            categoryId: savedCategories["Electronics"]._id,
          },
        },
        { upsert: true, new: true },
      );
      savedBrands[brand.name] = doc;
    }

    // 3. SubCategories
    const savedSubCategories = {};
    for (const sub of subCategoriesInput) {
      const parentCat = savedCategories[sub.categoryName];
      const doc = await subCategoryModel.findOneAndUpdate(
        { name: sub.name },
        {
          $setOnInsert: {
            name: sub.name,
            slug: makeSlug(sub.name),
            category: parentCat._id,
            createdBy: defaultOwnerId,
          },
        },
        { upsert: true, new: true },
      );
      savedSubCategories[sub.name] = doc;
    }

    // 4. Products (45 منتج)
    for (const item of rawProducts) {
      await productModel.findOneAndUpdate(
        { title: item.title },
        {
          $setOnInsert: {
            title: item.title,
            slug: makeSlug(item.title),
            description: item.desc,
            price: item.price,
            priceAfterDiscount: item.disc,
            rateAvg: item.rate,
            rateCount: item.count,
            stock: item.stock,
            sold: item.sold,
            category: savedCategories[item.cat]._id,
            subCategory: savedSubCategories[item.sub]._id,
            brand: savedBrands[item.brand]._id,
            userId: defaultOwnerId,
            imageCover: item.img,
            images: [item.img],
          },
        },
        { upsert: true, new: true },
      );
    }

    // 5. Coupons
    for (const coupon of couponsData) {
      await couponModel.findOneAndUpdate(
        { code: coupon.code },
        { $setOnInsert: coupon },
        { upsert: true, new: true },
      );
    }

    const totalProducts = await productModel.countDocuments();
    const totalCategories = await categoryModel.countDocuments();
    const totalSubCategories = await subCategoryModel.countDocuments();
    const totalBrands = await brandModel.countDocuments();

    console.log(
      `Done! DB now has: ${totalCategories} Categories, ${totalSubCategories} SubCategories, ${totalBrands} Brands, ${totalProducts} Products.`,
    );

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Seeder error:", error);
    process.exit(1);
  }
};

seedDatabase();
