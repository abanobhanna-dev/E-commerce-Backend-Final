import { GoogleGenAI, Type } from "@google/genai";
import { getStoreCatalogForAI } from "../../services/chat.services.js";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description:
        "Helpful shopping assistant reply in the exact same language the customer used (Arabic or English). Mention only products from the catalog. If no product matches, clearly say so without inventing products.",
    },
    productIds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "Exact IDs from the provided store catalog that match the customer's request (max 5). Empty array if none match.",
    },
  },
  required: ["reply", "productIds"],
};

const formatSuggestedProducts = (ids = [], productById) =>
  ids
    .map((id) => productById.get(String(id)))
    .filter(Boolean)
    .slice(0, 5)
    .map((p) => ({
      _id: p._id,
      title: p.title,
      price: p.price,
      priceAfterDiscount: p.priceAfterDiscount,
      rateAvg: p.rateAvg ?? p.ratingsAverage,
      stock: p.stock ?? p.quantity,
      imageCover: p.imageCover,
    }));

export const sendChatMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        status: "fail",
        message: "Please provide a message field.",
      });
    }

    const cleanMessage = message.trim();
    const isArabic = /[\u0600-\u06FF]/.test(cleanMessage);

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        status: "error",
        message: "GEMINI_API_KEY is missing on the server.",
      });
    }

    const { compactCatalog, productById } = await getStoreCatalogForAI();

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { timeout: 15000 },
    });

    const systemInstruction =
      "You are the smart shopping assistant for FreshCart online store. " +
      "You receive the store's real product catalog as JSON. " +
      "Understand the customer's intent naturally (including Arabic dialects, typos, synonyms, categories, brands, budgets, and sorting like cheapest or highest rated). " +
      "Select ONLY matching products from the provided catalog and return their exact IDs in productIds. " +
      "If nothing in the catalog matches what the customer asked for (for example they ask for a chair and there are no chairs), return an empty productIds array [] and apologize politely in their language without suggesting unrelated items. " +
      "Never invent products, prices, or IDs, and never print raw IDs inside the reply text.";

    const prompt = `Store Catalog:\n${JSON.stringify(compactCatalog)}\n\nCustomer Message: "${cleanMessage}"`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        systemInstruction,
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema,
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    const validProducts = formatSuggestedProducts(
      parsed.productIds || [],
      productById,
    );

    return res.status(200).json({
      status: "success",
      reply:
        parsed.reply ||
        (isArabic
          ? "مفيش منتجات مطابقة لطلبك حالياً."
          : "No matching products found."),
      suggestedProducts: validProducts,
    });
  } catch (error) {
    console.error("Chat error:", error?.status, error?.message);
    return res.status(503).json({
      status: "error",
      message:
        error?.status === 429
          ? "الخدمة عليها ضغط حالياً، جرب تاني بعد ثواني."
          : "حصلت مشكلة مؤقتة في الاتصال بالمساعد الذكي، جرب تاني.",
    });
  }
};
