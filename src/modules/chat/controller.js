import { GoogleGenAI, Type } from "@google/genai";
import { productModel } from "../../../database/models/product.model.js";
import { categoryModel } from "../../../database/models/category.model.js";
import { brandModel } from "../../../database/models/brand.model.js";

const intentCatalog = [
  {
    keywords: [
      "لابتوب",
      "لاب توب",
      "لاب",
      "laptop",
      "macbook",
      "notebook",
      "كمبيوتر",
    ],
    tokens: [
      "laptop",
      "macbook",
      "notebook",
      "book4",
      "xps",
      "g15",
      "victus",
      "legion",
      "pavilion",
      "thinkpad",
      "ideapad",
      "zenbook",
      "vivobook",
      "inspiron",
      "latitude",
      "matebook",
      "omen",
      "nitro",
      "predator",
      "rog",
      "tuf",
    ],
  },
  {
    keywords: [
      "موبايل",
      "موبايلات",
      "هاتف",
      "تليفون",
      "فون",
      "phone",
      "iphone",
      "galaxy",
      "samsung",
    ],
    tokens: [
      "phone",
      "iphone",
      "galaxy",
      "xperia",
      "flip",
      "fold",
      "pixel",
      "redmi",
      "realme",
      "oppo",
      "vivo",
      "oneplus",
      "note",
    ],
  },
  {
    keywords: [
      "سماعة",
      "سماعات",
      "هيدفون",
      "ايربودز",
      "headphones",
      "airpods",
      "buds",
      "audio",
    ],
    tokens: [
      "headphones",
      "headset",
      "airpods",
      "buds",
      "wh-1000",
      "earbuds",
      "audio",
    ],
  },
  {
    keywords: ["ماوس", "كيبورد", "mouse", "keyboard"],
    tokens: ["mouse", "keyboard", "mx master", "superlight", "keychron"],
  },
  {
    keywords: [
      "بلايستيشن",
      "العاب",
      "ألعاب",
      "جيمنج",
      "playstation",
      "gaming",
      "ps5",
      "ps4",
      "xbox",
    ],
    tokens: ["playstation", "ps5", "ps4", "xbox", "gaming", "controller"],
  },
  {
    keywords: ["جزمة", "حذاء", "كوتشي", "سنيكرز", "shoes", "sneakers"],
    tokens: [
      "shoes",
      "sneakers",
      "ultraboost",
      "samba",
      "air max",
      "air force",
      "running",
      "trainer",
    ],
  },
  {
    keywords: [
      "هدوم",
      "ملابس",
      "تيشيرت",
      "هودي",
      "جاكيت",
      "بنطلون",
      "فستان",
      "clothes",
      "dress",
      "hoodie",
      "trousers",
      "shirt",
    ],
    tokens: [
      "hoodie",
      "chino",
      "blazer",
      "trousers",
      "overshirt",
      "fleece",
      "track",
      "dress",
      "shirt",
      "t-shirt",
      "tee",
      "jacket",
      "pants",
      "jeans",
      "coat",
    ],
  },
  {
    keywords: [
      "كتاب",
      "كتب",
      "رواية",
      "روايات",
      "ادوات",
      "أدوات",
      "مكتبية",
      "book",
      "books",
      "stationery",
    ],
    tokens: [
      "book",
      "books",
      "novel",
      "atomic",
      "clean code",
      "pragmatic",
      "notebook",
      "pen",
      "stationery",
    ],
  },
  {
    keywords: [
      "اثاث",
      "أثاث",
      "كنبة",
      "ركنة",
      "كرسي",
      "مكتب",
      "مطبخ",
      "sofa",
      "chair",
      "desk",
      "lamp",
    ],
    tokens: [
      "sofa",
      "desk",
      "chair",
      "armchair",
      "lamp",
      "dinnerware",
      "microwave",
      "table",
    ],
  },
  {
    keywords: [
      "عناية",
      "بشرة",
      "سيروم",
      "غسول",
      "شعر",
      "serum",
      "hair",
      "skin",
    ],
    tokens: ["serum", "wash", "hair", "skin", "revitalift", "elvive", "cream"],
  },
];

const getEffectivePrice = (p) =>
  p.priceAfterDiscount &&
  Number(p.priceAfterDiscount) > 0 &&
  Number(p.priceAfterDiscount) < Number(p.price)
    ? Number(p.priceAfterDiscount)
    : Number(p.price || 0);

const extractMaxPrice = (text) => {
  const match = text.match(
    /(?:أقل من|اقل من|تحت|بحد أقصى|بحد اقصى|under|below|less than|max)\s*(\d[\d,]*)/i,
  );
  if (!match) return null;
  const num = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(num) && num > 0 ? num : null;
};

const matchIntentProducts = (products, text) => {
  const lower = text.toLowerCase();
  const matchedIntent = intentCatalog.find((group) =>
    group.keywords.some((kw) => lower.includes(kw)),
  );

  if (!matchedIntent) return null;

  return products.filter((p) => {
    const titleLower = String(p.title || "").toLowerCase();
    const descLower = String(p.description || "").toLowerCase();
    const catLower = String(p.category?.name || "").toLowerCase();

    return matchedIntent.tokens.some(
      (token) =>
        titleLower.includes(token) ||
        catLower.includes(token) ||
        (token.length >= 5 && descLower.includes(token)),
    );
  });
};

const sanitizeReplyText = (text) =>
  String(text || "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .split("\n")
    .filter(
      (line) =>
        !/^\s*\*?\s*(رقم المنتج|معرف المنتج|product\s*id|id)\s*[:：]/i.test(
          line,
        ),
    )
    .join("\n")
    .replace(/\(\s*(?:ID|رقم المنتج)\s*[:：][^)]*\)/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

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
    const maxPrice = extractMaxPrice(cleanText);

    const [allProducts, categories, brands] = await Promise.all([
      productModel
        .find()
        .populate("category", "name")
        .populate("brand", "name")
        .select(
          "title description price priceAfterDiscount rateAvg stock imageCover category brand _id",
        )
        .lean(),
      categoryModel.find().select("name _id").lean(),
      brandModel.find().select("name _id").lean(),
    ]);

    const intentMatched = matchIntentProducts(allProducts, cleanText);
    const hasSpecificIntent = intentMatched !== null;

    let candidateProducts = hasSpecificIntent ? intentMatched : allProducts;

    if (maxPrice !== null) {
      candidateProducts = candidateProducts.filter(
        (p) => getEffectivePrice(p) <= maxPrice,
      );
    }

    // لو المستخدم طلب نوع منتج محدد أو حد سعر ولم يوجد أي منتج مطابق فعلياً
    if ((hasSpecificIntent || maxPrice !== null) && candidateProducts.length === 0) {
      const isArabic = /[\u0600-\u06FF]/.test(cleanText);
      let noMatchReply;

      if (hasSpecificIntent && maxPrice !== null) {
        noMatchReply = isArabic
          ? `عذراً، لا توجد منتجات مطابقة لطلبك بسعر ${maxPrice.toLocaleString()} جنيه أو أقل حالياً في المتجر.`
          : `Sorry, no matching products under ${maxPrice.toLocaleString()} EGP are currently available in our store.`;
      } else if (hasSpecificIntent) {
        noMatchReply = isArabic
          ? "عذراً، هذا النوع من المنتجات غير متوفر حالياً في متجر FreshCart."
          : "Sorry, this type of product is not currently available in FreshCart.";
      } else {
        noMatchReply = isArabic
          ? `عذراً، لا توجد منتجات متوفرة بسعر ${maxPrice.toLocaleString()} جنيه أو أقل حالياً.`
          : `Sorry, no products are currently available for ${maxPrice.toLocaleString()} EGP or less.`;
      }

      return res.status(200).json({
        status: "success",
        reply: noMatchReply,
        suggestedProducts: [],
      });
    }

    const productsById = new Map(
      candidateProducts.map((p) => [String(p._id), p]),
    );

    const compactCatalog = candidateProducts.slice(0, 25).map((p) => ({
      id: String(p._id),
      title: p.title,
      category: p.category?.name || "",
      brand: p.brand?.name || "",
      price: p.price,
      priceAfterDiscount:
        p.priceAfterDiscount && Number(p.priceAfterDiscount) > 0
          ? Number(p.priceAfterDiscount)
          : null,
      effectivePrice: getEffectivePrice(p),
      stock: p.stock,
      rateAvg: p.rateAvg,
    }));

    const prompt = `
You are the official AI shopping assistant for "FreshCart" E-Commerce store.

STRICT RULES:
1. Reply in the EXACT same language as the user message (Arabic if Arabic, English if English).
2. Rely ONLY on the provided "Filtered Store Products" list below. Every price, discount, stock status, or product name MUST come strictly from this list.
3. If the user set a maximum budget (${maxPrice ?? "none"}), ONLY recommend items from the list whose effectivePrice is <= ${maxPrice}.
4. Do NOT print raw database IDs, do NOT use ** or \` markdown symbols, and keep formatting clean and easy to read.
5. In "recommendedProductIds", include ONLY exact IDs from the provided list that you actually recommended (up to 5 items).

Store Categories: ${JSON.stringify(categories.map((c) => c.name))}
Store Brands: ${JSON.stringify(brands.map((b) => b.name))}
Filtered Store Products (${compactCatalog.length} items):
${JSON.stringify(compactCatalog)}

User Message:
${cleanText}
`;

    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description:
                "Clean, accurate response to the customer without raw IDs or markdown asterisks/backticks.",
            },
            recommendedProductIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description:
                "Exact product IDs from the provided list that match the request and were recommended.",
            },
          },
          required: ["reply", "recommendedProductIds"],
        },
      },
    });

    let parsed;
    try {
      parsed = JSON.parse(response.text);
    } catch {
      parsed = {
        reply: response.text || "عذراً، حدث خطأ أثناء معالجة طلبك.",
        recommendedProductIds: [],
      };
    }

    let finalProducts = (parsed.recommendedProductIds || [])
      .map((id) => productsById.get(String(id)))
      .filter(Boolean);

    if (finalProducts.length === 0 && hasSpecificIntent && candidateProducts.length > 0) {
      finalProducts = candidateProducts.slice(0, 4);
    }

    const cleanReply = sanitizeReplyText(parsed.reply);

    return res.status(200).json({
      status: "success",
      reply: cleanReply,
      suggestedProducts: finalProducts.slice(0, 5).map((p) => ({
        _id: p._id,
        title: p.title,
        price: p.price,
        priceAfterDiscount: p.priceAfterDiscount,
        rateAvg: p.rateAvg,
        stock: p.stock,
        imageCover: p.imageCover,
      })),
    });
  } catch (error) {
    next(error);
  }
};