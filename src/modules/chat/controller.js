import { GoogleGenAI } from "@google/genai";
import { productModel } from "../../../database/models/product.model.js";
import { categoryModel } from "../../../database/models/category.model.js";

const arabicToEnglishMap = [
  {
    ar: ["موبايل", "موبايلات", "هاتف", "تليفون", "فون"],
    en: ["phone", "iphone", "galaxy", "xperia", "flip"],
  },
  {
    ar: ["سماعة", "سماعات", "هيدفون", "ايربودز", "صوت"],
    en: ["headphones", "airpods", "buds", "audio"],
  },
  {
    ar: ["لاب", "لابتوب", "لاب توب", "كمبيوتر", "ماك"],
    en: ["laptop", "macbook", "dell", "book4", "keyboard", "mouse"],
  },
  {
    ar: ["بلايستيشن", "العاب", "ألعاب", "جيمنج", "جيمينج"],
    en: ["playstation", "gaming", "superlight"],
  },
  {
    ar: ["جزمة", "حذاء", "كوتشي", "سنيكرز", "جري"],
    en: ["shoes", "sneakers", "ultraboost", "samba", "air max", "air force"],
  },
  {
    ar: ["هدوم", "ملابس", "تيشيرت", "هودي", "جاكيت", "بنطلون", "بلوفر"],
    en: [
      "hoodie",
      "chino",
      "blazer",
      "trousers",
      "overshirt",
      "fleece",
      "track",
      "dress",
    ],
  },
  {
    ar: ["كنبة", "ركنة", "كرسي", "مكتب", "لمبة", "اثاث", "أثاث", "مطبخ"],
    en: [
      "sofa",
      "desk",
      "chair",
      "armchair",
      "lamp",
      "dinnerware",
      "microwave",
    ],
  },
  {
    ar: ["عناية", "بشرة", "سيروم", "غسول", "شعر"],
    en: ["serum", "wash", "hair", "revitalift", "elvive"],
  },
];

const expandSearchTerms = (text) => {
  const words = text
    .toLowerCase()
    .split(/[\s،,.!?]+/)
    .filter((w) => w.length >= 2);

  const terms = new Set(words);

  for (const group of arabicToEnglishMap) {
    const matchedArabic = group.ar.some((arWord) =>
      words.some((w) => w.includes(arWord) || arWord.includes(w)),
    );
    if (matchedArabic) {
      group.en.forEach((enWord) => terms.add(enWord));
    }
  }

  return Array.from(terms).slice(0, 12);
};

export const sendChatMessage = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide a message field.",
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const cleanText = message.trim();
    const terms = expandSearchTerms(cleanText);

    const searchFilter =
      terms.length > 0
        ? {
            $or: terms.flatMap((term) => [
              { title: { $regex: term, $options: "i" } },
              { description: { $regex: term, $options: "i" } },
            ]),
          }
        : {};

    let matchingProducts = await productModel
      .find(searchFilter)
      .select("title price priceAfterDiscount rateAvg stock imageCover _id")
      .limit(8)
      .lean();

    if (!matchingProducts.length) {
      matchingProducts = await productModel
        .find()
        .select("title price priceAfterDiscount rateAvg stock imageCover _id")
        .limit(8)
        .lean();
    }

    const categories = await categoryModel.find().select("name _id").lean();

    const storeContext = {
      availableCategories: categories.map((c) => c.name),
      sampleOrMatchedProducts: matchingProducts.map((p) => ({
        id: p._id,
        title: p.title,
        price: p.price,
        priceAfterDiscount: p.priceAfterDiscount,
        rateAvg: p.rateAvg,
        stock: p.stock,
        imageCover: p.imageCover,
      })),
    };

    const prompt = `
You are a helpful AI shopping assistant for an E-Commerce store.
Reply in the same language the user used (Arabic if the user writes in Arabic, English if English).
Use ONLY the store data provided below when recommending products or prices; do not invent fake products or prices that aren't in the list.
If the user asks for recommendations, suggest relevant items clearly with their price (and discounted price if available) and mention their ID.

Store Data:
${JSON.stringify(storeContext)}

User Message:
${cleanText}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    return res.status(200).json({
      status: "success",
      reply: response.text,
      suggestedProducts: matchingProducts,
    });
  } catch (error) {
    next(error);
  }
};
