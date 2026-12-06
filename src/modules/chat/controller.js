// import { GoogleGenAI, Type } from "@google/genai";
// import { productModel } from "../../../database/models/product.model.js";
// import { categoryModel } from "../../../database/models/category.model.js";
// import { brandModel } from "../../../database/models/brand.model.js";

// const intentCatalog = [
//   {
//     keywords: [
//       "لابتوب",
//       "لاب توب",
//       "لاب",
//       "laptop",
//       "macbook",
//       "notebook",
//       "كمبيوتر",
//     ],
//     tokens: [
//       "laptop",
//       "macbook",
//       "notebook",
//       "book4",
//       "xps",
//       "g15",
//       "victus",
//       "legion",
//       "pavilion",
//       "thinkpad",
//       "ideapad",
//       "zenbook",
//       "vivobook",
//       "inspiron",
//       "latitude",
//       "matebook",
//       "omen",
//       "nitro",
//       "predator",
//       "rog",
//       "tuf",
//     ],
//   },
//   {
//     keywords: [
//       "موبايل",
//       "موبايلات",
//       "هاتف",
//       "تليفون",
//       "فون",
//       "phone",
//       "iphone",
//       "galaxy",
//       "samsung",
//     ],
//     tokens: [
//       "phone",
//       "iphone",
//       "galaxy",
//       "xperia",
//       "flip",
//       "fold",
//       "pixel",
//       "redmi",
//       "realme",
//       "oppo",
//       "vivo",
//       "oneplus",
//       "note",
//     ],
//   },
//   {
//     keywords: [
//       "سماعة",
//       "سماعات",
//       "هيدفون",
//       "ايربودز",
//       "headphones",
//       "airpods",
//       "buds",
//       "audio",
//     ],
//     tokens: [
//       "headphones",
//       "headset",
//       "airpods",
//       "buds",
//       "wh-1000",
//       "earbuds",
//       "audio",
//     ],
//   },
//   {
//     keywords: ["ماوس", "كيبورد", "mouse", "keyboard"],
//     tokens: ["mouse", "keyboard", "mx master", "superlight", "keychron"],
//   },
//   {
//     keywords: [
//       "بلايستيشن",
//       "العاب",
//       "ألعاب",
//       "جيمنج",
//       "playstation",
//       "gaming",
//       "ps5",
//       "ps4",
//       "xbox",
//     ],
//     tokens: ["playstation", "ps5", "ps4", "xbox", "gaming", "controller"],
//   },
//   {
//     keywords: ["جزمة", "حذاء", "كوتشي", "سنيكرز", "shoes", "sneakers"],
//     tokens: [
//       "shoes",
//       "sneakers",
//       "ultraboost",
//       "samba",
//       "air max",
//       "air force",
//       "running",
//       "trainer",
//     ],
//   },
//   {
//     keywords: [
//       "هدوم",
//       "ملابس",
//       "تيشيرت",
//       "هودي",
//       "جاكيت",
//       "بنطلون",
//       "فستان",
//       "clothes",
//       "dress",
//       "hoodie",
//       "trousers",
//       "shirt",
//     ],
//     tokens: [
//       "hoodie",
//       "chino",
//       "blazer",
//       "trousers",
//       "overshirt",
//       "fleece",
//       "track",
//       "dress",
//       "shirt",
//       "t-shirt",
//       "tee",
//       "jacket",
//       "pants",
//       "jeans",
//       "coat",
//     ],
//   },
//   {
//     keywords: [
//       "كتاب",
//       "كتب",
//       "رواية",
//       "روايات",
//       "ادوات",
//       "أدوات",
//       "مكتبية",
//       "book",
//       "books",
//       "stationery",
//     ],
//     tokens: [
//       "book",
//       "books",
//       "novel",
//       "atomic",
//       "clean code",
//       "pragmatic",
//       "notebook",
//       "pen",
//       "stationery",
//     ],
//   },
//   {
//     keywords: [
//       "اثاث",
//       "أثاث",
//       "كنبة",
//       "ركنة",
//       "كرسي",
//       "مكتب",
//       "مطبخ",
//       "sofa",
//       "chair",
//       "desk",
//       "lamp",
//     ],
//     tokens: [
//       "sofa",
//       "desk",
//       "chair",
//       "armchair",
//       "lamp",
//       "dinnerware",
//       "microwave",
//       "table",
//     ],
//   },
//   {
//     keywords: [
//       "عناية",
//       "بشرة",
//       "سيروم",
//       "غسول",
//       "شعر",
//       "serum",
//       "hair",
//       "skin",
//     ],
//     tokens: ["serum", "wash", "hair", "skin", "revitalift", "elvive", "cream"],
//   },
// ];

// const getEffectivePrice = (p) =>
//   p.priceAfterDiscount &&
//   Number(p.priceAfterDiscount) > 0 &&
//   Number(p.priceAfterDiscount) < Number(p.price)
//     ? Number(p.priceAfterDiscount)
//     : Number(p.price || 0);

// const extractMaxPrice = (text) => {
//   const match = text.match(
//     /(?:أقل من|اقل من|تحت|بحد أقصى|بحد اقصى|under|below|less than|max)\s*(\d[\d,]*)/i,
//   );
//   if (!match) return null;
//   const num = Number(match[1].replace(/,/g, ""));
//   return Number.isFinite(num) && num > 0 ? num : null;
// };

// const matchIntentProducts = (products, text, categoryMap) => {
//   const lower = text.toLowerCase();
//   const matchedIntent = intentCatalog.find((group) =>
//     group.keywords.some((kw) => lower.includes(kw)),
//   );

//   if (!matchedIntent) return null;

//   return products.filter((p) => {
//     const titleLower = String(p.title || "").toLowerCase();
//     const descLower = String(p.description || "").toLowerCase();
//     const catName =
//       categoryMap.get(String(p.category || p.categories || "")) || "";
//     const catLower = catName.toLowerCase();

//     return matchedIntent.tokens.some(
//       (token) =>
//         titleLower.includes(token) ||
//         catLower.includes(token) ||
//         (token.length >= 5 && descLower.includes(token)),
//     );
//   });
// };

// const sanitizeReplyText = (text) =>
//   String(text || "")
//     .replace(/\*\*/g, "")
//     .replace(/`/g, "")
//     .split("\n")
//     .filter(
//       (line) =>
//         !/^\s*\*?\s*(رقم المنتج|معرف المنتج|product\s*id|id)\s*[:：]/i.test(
//           line,
//         ),
//     )
//     .join("\n")
//     .replace(/\(\s*(?:ID|رقم المنتج)\s*[:：][^)]*\)/gi, "")
//     .replace(/\n{3,}/g, "\n\n")
//     .trim();

// const buildFallbackReply = (products, isArabic, isExactMatch = true) => {
//   if (!products.length || !isExactMatch) {
//     return isArabic
//       ? "عذراً، هذا المنتج غير متوفر حالياً في متجر FreshCart. يمكنك سؤالي عن المنتجات المتوفرة مثل اللابتوبات، الهواتف، السماعات، أو المنتجات ضمن ميزانية محددة."
//       : "Sorry, this item is not currently available in FreshCart. Ask me about available laptops, phones, headphones, or items within a specific budget.";
//   }

//   const lines = products.slice(0, 4).map((p) => {
//     const price = getEffectivePrice(p).toLocaleString();
//     const stockText =
//       typeof p.stock === "number"
//         ? p.stock > 0
//           ? isArabic
//             ? `متوفر ${p.stock} قطعة`
//             : `In stock: ${p.stock}`
//           : isArabic
//             ? "غير متوفر حالياً"
//             : "Out of stock"
//         : "";
//     return stockText
//       ? `- ${p.title}: ${price} EGP (${stockText})`
//       : `- ${p.title}: ${price} EGP`;
//   });

//   return isArabic
//     ? `إليك المنتجات المتوفرة المطابقة لطلبك:\n${lines.join("\n")}`
//     : `Here are the matching products available in our store:\n${lines.join("\n")}`;
// };

// export const sendChatMessage = async (req, res, next) => {
//   try {
//     const { message } = req.body;

//     if (!message || !message.trim()) {
//       return res.status(400).json({
//         status: "fail",
//         message: "Please provide a message field.",
//       });
//     }

//     const cleanText = message.trim();
//     const isArabic = /[\u0600-\u06FF]/.test(cleanText);
//     const maxPrice = extractMaxPrice(cleanText);

//     const [allProducts, categories, brands] = await Promise.all([
//       productModel.find().lean(),
//       categoryModel.find().select("name _id").lean(),
//       brandModel.find().select("name _id").lean(),
//     ]);

//     const categoryMap = new Map(
//       categories.map((c) => [String(c._id), c.name || ""]),
//     );
//     const brandMap = new Map(brands.map((b) => [String(b._id), b.name || ""]));

//     const intentMatched = matchIntentProducts(
//       allProducts,
//       cleanText,
//       categoryMap,
//     );
//     const hasSpecificIntent = intentMatched !== null;

//     const stopWords = new Set([
//       "عايز",
//       "عاوز",
//       "محتاج",
//       "رشح",
//       "لي",
//       "ليه",
//       "منتج",
//       "منتجات",
//       "متوفر",
//       "متوفرة",
//       "سعر",
//       "بكام",
//       "في",
//       "من",
//       "على",
//       "عن",
//       "او",
//       "أو",
//       "و",
//       "the",
//       "a",
//       "an",
//       "for",
//       "me",
//       "show",
//       "find",
//       "want",
//       "need",
//     ]);

//     const queryTokens = cleanText
//       .toLowerCase()
//       .replace(/[^\u0600-\u06FFa-z0-9\s]/gi, " ")
//       .split(/\s+/)
//       .filter((w) => w.length >= 2 && !stopWords.has(w));

//     const keywordMatches = allProducts.filter((p) => {
//       const hay = `${p.title || ""} ${p.description || ""} ${
//         categoryMap.get(String(p.category || p.categories || "")) || ""
//       } ${brandMap.get(String(p.brand || "")) || ""}`.toLowerCase();
//       return queryTokens.some((tok) => hay.includes(tok));
//     });

//     const hasDirectKeywordMatch =
//       queryTokens.length > 0 && keywordMatches.length > 0;
//     const isGenuineMatch =
//       hasSpecificIntent || maxPrice !== null || hasDirectKeywordMatch;

//     if (!isGenuineMatch) {
//       return res.status(200).json({
//         status: "success",
//         reply: buildFallbackReply([], isArabic, false),
//         suggestedProducts: [],
//       });
//     }

//     let candidateProducts = hasSpecificIntent
//       ? intentMatched
//       : hasDirectKeywordMatch
//         ? keywordMatches
//         : allProducts;

//     if (maxPrice !== null) {
//       candidateProducts = candidateProducts.filter(
//         (p) => getEffectivePrice(p) <= maxPrice,
//       );
//     }

//     if (
//       (hasSpecificIntent || maxPrice !== null || hasDirectKeywordMatch) &&
//       candidateProducts.length === 0
//     ) {
//       let noMatchReply;
//       if (hasSpecificIntent && maxPrice !== null) {
//         noMatchReply = isArabic
//           ? `عذراً، لا توجد منتجات مطابقة لطلبك بسعر ${maxPrice.toLocaleString()} جنيه أو أقل حالياً في المتجر.`
//           : `Sorry, no matching products under ${maxPrice.toLocaleString()} EGP are currently available in our store.`;
//       } else if (hasSpecificIntent || hasDirectKeywordMatch) {
//         noMatchReply = isArabic
//           ? "عذراً، هذا المنتج غير متوفر حالياً في متجر FreshCart."
//           : "Sorry, this product is not currently available in FreshCart.";
//       } else {
//         noMatchReply = isArabic
//           ? `عذراً، لا توجد منتجات متوفرة بسعر ${maxPrice.toLocaleString()} جنيه أو أقل حالياً.`
//           : `Sorry, no products are currently available for ${maxPrice.toLocaleString()} EGP or less.`;
//       }

//       return res.status(200).json({
//         status: "success",
//         reply: noMatchReply,
//         suggestedProducts: [],
//       });
//     }

//     const productsById = new Map(
//       candidateProducts.map((p) => [String(p._id), p]),
//     );

//     const compactCatalog = candidateProducts.slice(0, 25).map((p) => ({
//       id: String(p._id),
//       title: p.title,
//       category: categoryMap.get(String(p.category || p.categories || "")) || "",
//       brand: brandMap.get(String(p.brand || "")) || "",
//       price: p.price,
//       priceAfterDiscount:
//         p.priceAfterDiscount && Number(p.priceAfterDiscount) > 0
//           ? Number(p.priceAfterDiscount)
//           : null,
//       effectivePrice: getEffectivePrice(p),
//       stock: p.stock,
//       rateAvg: p.rateAvg,
//     }));

//     let cleanReply = "";
//     let finalProducts = [];

//     try {
//       const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

//       const prompt = `
// You are the official AI shopping assistant for "FreshCart" E-Commerce store.

// STRICT RULES:
// 1. Reply in the EXACT same language as the user message (Arabic if Arabic, English if English).
// 2. Rely ONLY on the provided "Filtered Store Products" list below. Every price, discount, stock status, or product name MUST come strictly from this list.
// 3. If the user set a maximum budget (${maxPrice ?? "none"}), ONLY recommend items from the list whose effectivePrice is <= ${maxPrice}.
// 4. Do NOT print raw database IDs, do NOT use ** or \` markdown symbols, and keep formatting clean and easy to read.
// 5. In "recommendedProductIds", include ONLY exact IDs from the provided list that you actually recommended (up to 5 items).

// Store Categories: ${JSON.stringify(categories.map((c) => c.name))}
// Store Brands: ${JSON.stringify(brands.map((b) => b.name))}
// Filtered Store Products (${compactCatalog.length} items):
// ${JSON.stringify(compactCatalog)}

// User Message:
// ${cleanText}
// `;

//       const response = await ai.models.generateContent({
//         model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
//         contents: prompt,
//         config: {
//           temperature: 0.1,
//           responseMimeType: "application/json",
//           responseSchema: {
//             type: Type.OBJECT,
//             properties: {
//               reply: { type: Type.STRING },
//               recommendedProductIds: {
//                 type: Type.ARRAY,
//                 items: { type: Type.STRING },
//               },
//             },
//             required: ["reply", "recommendedProductIds"],
//           },
//         },
//       });

//       const parsed = JSON.parse(response.text);
//       finalProducts = (parsed.recommendedProductIds || [])
//         .map((id) => productsById.get(String(id)))
//         .filter(Boolean);
//       cleanReply = sanitizeReplyText(parsed.reply);
//     } catch (aiErr) {
//       console.error("Chat AI fallback triggered:", aiErr?.message || aiErr);
//       finalProducts = candidateProducts.slice(0, 4);
//       cleanReply = buildFallbackReply(finalProducts, isArabic, true);
//     }

//     if (finalProducts.length === 0 && candidateProducts.length > 0) {
//       finalProducts = candidateProducts.slice(0, 4);
//     }

//     if (!cleanReply) {
//       cleanReply = buildFallbackReply(finalProducts, isArabic, true);
//     }

//     return res.status(200).json({
//       status: "success",
//       reply: cleanReply,
//       suggestedProducts: finalProducts.slice(0, 5).map((p) => ({
//         _id: p._id,
//         title: p.title,
//         price: p.price,
//         priceAfterDiscount: p.priceAfterDiscount,
//         rateAvg: p.rateAvg,
//         stock: p.stock,
//         imageCover: p.imageCover,
//       })),
//     });
//   } catch (error) {
//     next(error);
//   }
// };
import { GoogleGenAI, Type } from "@google/genai";
import { productModel } from "../../../database/models/product.model.js";
import { categoryModel } from "../../../database/models/category.model.js";
import { brandModel } from "../../../database/models/brand.model.js";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

// غيّر الأسماء دي لو الـ schema بتاعتك مختلفة
const CATEGORY_FIELD = "category";
const BRAND_FIELD = "brand";

const MAX_HISTORY = 6;
const MAX_CANDIDATES = 25;

/* ----------------------------- helpers ----------------------------- */

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getEffectivePrice = (p) =>
  p.priceAfterDiscount &&
  Number(p.priceAfterDiscount) > 0 &&
  Number(p.priceAfterDiscount) < Number(p.price)
    ? Number(p.priceAfterDiscount)
    : Number(p.price || 0);

const sanitizeReplyText = (text) =>
  String(text || "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

// history جاي من الفرونت: [{ role: "user" | "model", text: "..." }]
const cleanHistory = (history) => {
  if (!Array.isArray(history)) return [];
  const items = history
    .filter((h) => h && typeof h.text === "string" && h.text.trim())
    .slice(-MAX_HISTORY)
    .map((h) => ({
      role: ["model", "assistant", "bot"].includes(h.role) ? "model" : "user",
      parts: [{ text: h.text.trim().slice(0, 500) }],
    }));
  // Gemini لازم المحادثة تبدأ برسالة user
  while (items.length && items[0].role !== "user") items.shift();
  return items;
};

const formatProductLine = (p, isArabic) => {
  const price = getEffectivePrice(p).toLocaleString();
  let stockText = "";
  if (typeof p.stock === "number") {
    stockText =
      p.stock > 0
        ? isArabic
          ? `متوفر ${p.stock} قطعة`
          : `In stock: ${p.stock}`
        : isArabic
          ? "غير متوفر حالياً"
          : "Out of stock";
  }
  return stockText
    ? `- ${p.title}: ${price} EGP (${stockText})`
    : `- ${p.title}: ${price} EGP`;
};

const buildNotFoundReply = (isArabic, maxPrice) => {
  if (maxPrice) {
    return isArabic
      ? `عذراً، لا توجد منتجات مطابقة لطلبك بسعر ${maxPrice.toLocaleString()} جنيه أو أقل حالياً في المتجر.`
      : `Sorry, no matching products under ${maxPrice.toLocaleString()} EGP are currently available in our store.`;
  }
  return isArabic
    ? "عذراً، هذا المنتج غير متوفر حالياً في متجر FreshCart. يمكنك سؤالي عن المنتجات المتوفرة مثل اللابتوبات، الهواتف، السماعات، أو المنتجات ضمن ميزانية محددة."
    : "Sorry, this item is not currently available in FreshCart. Ask me about available laptops, phones, headphones, or items within a specific budget.";
};

const toSuggestedProduct = (p) => ({
  _id: p._id,
  title: p.title,
  price: p.price,
  priceAfterDiscount: p.priceAfterDiscount,
  rateAvg: p.rateAvg,
  stock: p.stock,
  imageCover: p.imageCover,
});

/* ------------------- step 1: understand the message ------------------- */

const extractIntent = async (
  ai,
  historyContents,
  cleanText,
  categories,
  brands,
) => {
  const systemInstruction = `
You analyse messages sent to the FreshCart store assistant.
Use the conversation history to resolve references such as "it", "the cheaper one", "ok", "تمام".

- type = "search": the user wants to find, see, compare or ask about products, prices, availability or recommendations.
- type = "chat": confirmations, thanks, greetings, or anything that is NOT asking for products.
  For "chat", write chatReply in the user's language: 1-2 short sentences. NEVER mention a specific product, price or stock in chatReply. If it fits, ask what they would like next.
- category: the exact name from Store Categories if one clearly fits, otherwise "".
- keywords: up to 5 product search words in ENGLISH, as they would appear in product titles (translate Arabic, e.g. لابتوب -> laptop, موبايل -> phone). Include brand/model names if mentioned. No filler words like "want" or "show".
- maxPrice: the budget in EGP if the user states one, otherwise 0.

Store Categories: ${JSON.stringify(categories.map((c) => c.name))}
Store Brands: ${JSON.stringify(brands.map((b) => b.name))}
`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [
      ...historyContents,
      { role: "user", parts: [{ text: cleanText }] },
    ],
    config: {
      temperature: 0,
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: ["search", "chat"] },
          category: { type: Type.STRING },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          maxPrice: { type: Type.NUMBER },
          chatReply: { type: Type.STRING },
        },
        required: ["type"],
      },
    },
  });

  return JSON.parse(response.text);
};

/* -------------- step 2: search the DB with our own code -------------- */

const findCandidates = async (intent, categories, brands) => {
  const keywords = (Array.isArray(intent.keywords) ? intent.keywords : [])
    .map((k) => String(k).trim().toLowerCase())
    .filter((k) => k.length >= 2)
    .slice(0, 5);

  const maxPrice = Number(intent.maxPrice) > 0 ? Number(intent.maxPrice) : null;
  const wantedCategory = String(intent.category || "")
    .trim()
    .toLowerCase();

  const categoryIds = categories
    .filter((c) => {
      const name = String(c.name || "").toLowerCase();
      if (!name) return false;
      return (
        (wantedCategory && name === wantedCategory) ||
        keywords.some((k) => name.includes(k))
      );
    })
    .map((c) => String(c._id));

  const brandIds = brands
    .filter((b) => {
      const name = String(b.name || "").toLowerCase();
      return name && keywords.some((k) => k === name || k.includes(name));
    })
    .map((b) => String(b._id));

  const hasSearchTerms = keywords.length > 0 || categoryIds.length > 0;

  const filter = {};
  if (hasSearchTerms) {
    const or = keywords.flatMap((k) => {
      const rx = new RegExp(escapeRegex(k), "i");
      return [{ title: rx }, { description: rx }];
    });
    if (categoryIds.length) or.push({ [CATEGORY_FIELD]: { $in: categoryIds } });
    if (brandIds.length) or.push({ [BRAND_FIELD]: { $in: brandIds } });
    filter.$or = or;
  }

  let found = await productModel
    .find(filter)
    .sort(hasSearchTerms ? {} : { rateAvg: -1 })
    .limit(300)
    .lean();

  if (maxPrice !== null) {
    found = found.filter((p) => getEffectivePrice(p) <= maxPrice);
  }

  const score = (p) => {
    const title = String(p.title || "").toLowerCase();
    const desc = String(p.description || "").toLowerCase();
    let s = 0;
    for (const k of keywords) {
      if (title.includes(k)) s += 3;
      else if (desc.includes(k)) s += 1;
    }
    if (categoryIds.includes(String(p[CATEGORY_FIELD]))) s += 2;
    if (brandIds.includes(String(p[BRAND_FIELD]))) s += 2;
    return s;
  };

  found.sort(
    (a, b) =>
      score(b) - score(a) ||
      Number((b.stock || 0) > 0) - Number((a.stock || 0) > 0) ||
      (b.rateAvg || 0) - (a.rateAvg || 0),
  );

  return { candidates: found.slice(0, MAX_CANDIDATES), maxPrice };
};

/* ---------------- step 3: let the model pick & introduce --------------- */

const pickProducts = async (
  ai,
  historyContents,
  cleanText,
  candidates,
  categories,
  brands,
  maxPrice,
) => {
  const categoryMap = new Map(categories.map((c) => [String(c._id), c.name]));
  const brandMap = new Map(brands.map((b) => [String(b._id), b.name]));

  const compactCatalog = candidates.map((p) => ({
    id: String(p._id),
    title: p.title,
    category: categoryMap.get(String(p[CATEGORY_FIELD])) || "",
    brand: brandMap.get(String(p[BRAND_FIELD])) || "",
    effectivePrice: getEffectivePrice(p),
    stock: p.stock,
    rateAvg: p.rateAvg,
  }));

  const systemInstruction = `
You are the official AI shopping assistant for the "FreshCart" store.

STRICT RULES:
1. Reply in the same language as the user's last message.
2. Use ONLY the products in the provided list. Never invent product names, specs, prices, discounts or stock.
3. Do NOT write prices, numbers, counts or a product list inside "reply". The app shows product cards and prices separately. Write 1-2 short sentences introducing your picks.
4. If the user asked for a specific brand, model or type that is NOT in the list, say clearly that it is not available, and offer the closest items from the list as alternatives.
5. "recommendedProductIds": exact ids from the list, max 5, only items that really fit the request. Use an empty array if nothing fits.
6. No markdown symbols (no ** and no backticks) and never print raw ids in "reply".
${maxPrice ? `7. The user's budget is ${maxPrice} EGP. Only recommend items whose effectivePrice is <= ${maxPrice}.` : ""}
`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [
      ...historyContents,
      {
        role: "user",
        parts: [
          {
            text: `Filtered store products (${compactCatalog.length} items):\n${JSON.stringify(
              compactCatalog,
            )}\n\nUser message:\n${cleanText}`,
          },
        ],
      },
    ],
    config: {
      temperature: 0.1,
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          recommendedProductIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["reply", "recommendedProductIds"],
      },
    },
  });

  return JSON.parse(response.text);
};

/* ------------------------------ controller ------------------------------ */

export const sendChatMessage = async (req, res, next) => {
  try {
    const { message, history } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide a message field.",
      });
    }

    const cleanText = message.trim().slice(0, 500);
    const isArabic = /[\u0600-\u06FF]/.test(cleanText);
    const historyContents = cleanHistory(history);

    const [categories, brands] = await Promise.all([
      categoryModel.find().select("name _id").lean(),
      brandModel.find().select("name _id").lean(),
    ]);

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // 1) فهم الطلب (مع الـ history)
    let intent;
    try {
      intent = await extractIntent(
        ai,
        historyContents,
        cleanText,
        categories,
        brands,
      );
    } catch (err) {
      console.error("Intent extraction failed:", err?.message || err);
      return res.status(200).json({
        status: "success",
        reply: isArabic
          ? "عذراً، المساعد غير متاح حالياً. حاول مرة أخرى بعد قليل."
          : "Sorry, the assistant is temporarily unavailable. Please try again shortly.",
        suggestedProducts: [],
      });
    }

    // رسالة عادية (تمام، شكراً، أهلاً...) => مفيش بحث ومفيش منتجات
    if (intent.type !== "search") {
      return res.status(200).json({
        status: "success",
        reply:
          sanitizeReplyText(intent.chatReply) ||
          (isArabic ? "كيف أقدر أساعدك؟" : "How can I help you?"),
        suggestedProducts: [],
      });
    }

    // 2) البحث في الداتابيز بالكود
    const { candidates, maxPrice } = await findCandidates(
      intent,
      categories,
      brands,
    );

    if (candidates.length === 0) {
      return res.status(200).json({
        status: "success",
        reply: buildNotFoundReply(isArabic, maxPrice),
        suggestedProducts: [],
      });
    }

    // 3) الموديل يختار ويكتب مقدمة قصيرة
    const productsById = new Map(candidates.map((p) => [String(p._id), p]));
    let intro = "";
    let finalProducts = [];

    try {
      const parsed = await pickProducts(
        ai,
        historyContents,
        cleanText,
        candidates,
        categories,
        brands,
        maxPrice,
      );
      finalProducts = (parsed.recommendedProductIds || [])
        .map((id) => productsById.get(String(id)))
        .filter(Boolean)
        .slice(0, 5);
      intro = sanitizeReplyText(parsed.reply);
    } catch (err) {
      console.error("Pick products failed:", err?.message || err);
      finalProducts = candidates.slice(0, 4);
      intro = isArabic
        ? "إليك المنتجات المتوفرة المطابقة لطلبك:"
        : "Here are the matching products available in our store:";
    }

    // الموديل شاف المنتجات ورفضهم كلهم => مفيش حاجة مناسبة
    if (finalProducts.length === 0) {
      return res.status(200).json({
        status: "success",
        reply: intro || buildNotFoundReply(isArabic, maxPrice),
        suggestedProducts: [],
      });
    }

    // الأسعار والمخزون بتتركّب من الداتابيز، مش من كلام الموديل
    const lines = finalProducts.map((p) => formatProductLine(p, isArabic));
    const reply = `${intro}\n\n${lines.join("\n")}`.trim();

    return res.status(200).json({
      status: "success",
      reply,
      suggestedProducts: finalProducts.map(toSuggestedProduct),
    });
  } catch (error) {
    next(error);
  }
};
