import { GoogleGenAI } from "@google/genai";
import {
  searchProductsInDb,
  extractQueryFromMessage,
  buildSafeFallbackReply,
} from "../../services/chat.services.js";

const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";

const formatSuggestedProducts = (rawProducts = []) =>
  rawProducts.slice(0, 5).map((p) => ({
    _id: p._id,
    title: p.title,
    price: p.price,
    priceAfterDiscount: p.priceAfterDiscount,
    rateAvg: p.rateAvg ?? p.ratingsAverage,
    stock: p.stock ?? p.quantity,
    imageCover: p.imageCover,
  }));

async function polishReplyWithGemini(cleanMessage, searchResult, isArabic) {
  if (!process.env.GEMINI_API_KEY) {
    return buildSafeFallbackReply(searchResult, isArabic);
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { timeout: 8000 },
  });

  const compactProducts = (searchResult.products || []).slice(0, 5).map((p) => ({
    title: p.title,
    price: p.effectivePrice ?? p.price,
    category: p.category,
    brand: p.brand,
    stock: p.stock,
  }));

  const prompt =
    `Customer message: "${cleanMessage}"\n` +
    `Language: ${isArabic ? "Arabic" : "English"}\n` +
    `Matching count: ${searchResult.count}\n` +
    `Products from database (ONLY use these): ${JSON.stringify(compactProducts)}\n` +
    `Write a short, helpful shopping assistant reply in the customer's language using ONLY the products above. ` +
    `If count is 0, clearly say no matching products were found. Do not invent any product or price.`;

  try {
    const response = await ai.models.generateContent({
      model: PRIMARY_MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { temperature: 0.1 },
    });

    const text = response?.text?.trim();
    return text || buildSafeFallbackReply(searchResult, isArabic);
  } catch {
    return buildSafeFallbackReply(searchResult, isArabic);
  }
}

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
    const extracted = extractQueryFromMessage(cleanMessage);

    if (!extracted.hasProductIntent) {
      return res.status(200).json({
        status: "success",
        reply: isArabic
          ? "أهلاً بك في FreshCart! اسألني عن أي منتج أو ميزانية محددة وسأعرض لك المتاح فوراً."
          : "Welcome to FreshCart! Ask me about any product or budget and I'll show you what's available.",
        suggestedProducts: [],
      });
    }

    const searchResult = await searchProductsInDb(extracted.params);
    const reply = await polishReplyWithGemini(
      cleanMessage,
      searchResult,
      isArabic,
    );

    return res.status(200).json({
      status: "success",
      reply,
      suggestedProducts: formatSuggestedProducts(searchResult.rawProducts),
    });
  } catch (error) {
    console.error("Chat controller error:", error?.message);
    return res.status(200).json({
      status: "success",
      reply: "حصلت مشكلة مؤقتة أثناء البحث في المتجر، جرّب تاني بعد ثوانٍ.",
      suggestedProducts: [],
    });
  }
};