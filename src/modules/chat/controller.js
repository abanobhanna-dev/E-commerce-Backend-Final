import { GoogleGenAI, Type } from "@google/genai";
import {
  searchProductsInDb,
  extractQueryFromMessage,
  buildSafeFallbackReply,
} from "../../services/chat.services.js";

const MODELS = [
  process.env.GEMINI_MODEL || "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

const searchProductsTool = {
  name: "searchProducts",
  description:
    "Search the FreshCart store database for products by keyword (product name, category, or brand), price range, stock availability, or sorting.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      keyword: {
        type: Type.STRING,
        description:
          "Search keyword such as product type, name, category, or brand (e.g. laptop, phone, headphones, shoes, or Arabic equivalent)",
      },
      minPrice: {
        type: Type.NUMBER,
        description: "Minimum effective price in EGP",
      },
      maxPrice: {
        type: Type.NUMBER,
        description: "Maximum effective price in EGP",
      },
      inStockOnly: {
        type: Type.BOOLEAN,
        description:
          "Set to true if user asks only for available/in-stock items",
      },
      sortBy: {
        type: Type.STRING,
        description:
          "Optional sort order: price_asc, price_desc, rating_desc, or default",
      },
    },
  },
};

const SYSTEM_INSTRUCTION =
  "You are the shopping assistant for FreshCart online store. " +
  "Reply in the exact same language the customer uses (Arabic if Arabic, English if English). " +
  "Whenever the user asks about products, recommendations, prices, budgets, categories, or availability, call the searchProducts tool first. " +
  "Only mention products returned by searchProducts. Never invent products, prices, discounts, or availability. " +
  "If searchProducts returns 0 products, clearly state that no matching products were found without inventing alternatives. " +
  "Do not print raw database IDs in the text reply.";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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

async function tryGeminiAssistant(cleanMessage) {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { timeout: 15000 },
  });

  const config = {
    systemInstruction: SYSTEM_INSTRUCTION,
    temperature: 0.1,
    tools: [{ functionDeclarations: [searchProductsTool] }],
  };

  const contents = [{ role: "user", parts: [{ text: cleanMessage }] }];

  let firstResponse = null;
  let usedModel = null;

  for (const model of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        firstResponse = await ai.models.generateContent({
          model,
          contents,
          config,
        });
        usedModel = model;
        break;
      } catch (err) {
        const status = err?.status;
        if (status === 400 || status === 401 || status === 403) {
          return null;
        }
        if (status === 404) {
          break;
        }
        await sleep(800);
      }
    }
    if (firstResponse) break;
  }

  if (!firstResponse) {
    return null;
  }

  const functionCall = firstResponse.functionCalls?.[0];
  if (!functionCall || functionCall.name !== "searchProducts") {
    const directText = firstResponse.text?.trim();
    if (!directText) return null;
    return {
      reply: directText,
      suggestedProducts: [],
    };
  }

  const searchResult = await searchProductsInDb(functionCall.args ?? {});
  const toolPayload = {
    count: searchResult.count,
    products: searchResult.products,
  };

  const candidateContent = firstResponse.candidates?.[0]?.content;
  if (!candidateContent) {
    return {
      reply: buildSafeFallbackReply(
        toolPayload,
        /[\u0600-\u06FF]/.test(cleanMessage),
      ),
      suggestedProducts: formatSuggestedProducts(searchResult.rawProducts),
    };
  }

  contents.push(candidateContent);
  contents.push({
    role: "user",
    parts: [
      {
        functionResponse: {
          name: functionCall.name,
          response: { result: toolPayload },
        },
      },
    ],
  });

  try {
    const secondResponse = await ai.models.generateContent({
      model: usedModel,
      contents,
      config,
    });
    const finalText = secondResponse.text?.trim();
    return {
      reply:
        finalText ||
        buildSafeFallbackReply(
          toolPayload,
          /[\u0600-\u06FF]/.test(cleanMessage),
        ),
      suggestedProducts: formatSuggestedProducts(searchResult.rawProducts),
    };
  } catch {
    return {
      reply: buildSafeFallbackReply(
        toolPayload,
        /[\u0600-\u06FF]/.test(cleanMessage),
      ),
      suggestedProducts: formatSuggestedProducts(searchResult.rawProducts),
    };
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

    try {
      const aiResult = await tryGeminiAssistant(cleanMessage);
      if (aiResult && aiResult.reply) {
        return res.status(200).json({
          status: "success",
          reply: aiResult.reply,
          suggestedProducts: aiResult.suggestedProducts ?? [],
        });
      }
    } catch (aiError) {
      console.error("Gemini assistant fallback triggered:", aiError?.message);
    }

    const extracted = extractQueryFromMessage(cleanMessage);
    if (extracted.hasProductIntent) {
      const searchResult = await searchProductsInDb(extracted.params);
      return res.status(200).json({
        status: "success",
        reply: buildSafeFallbackReply(searchResult, isArabic),
        suggestedProducts: formatSuggestedProducts(searchResult.rawProducts),
      });
    }

    return res.status(200).json({
      status: "success",
      reply: isArabic
        ? "أهلاً بك في FreshCart! يمكنك سؤالي عن أي منتج أو ميزانية محددة وسأعرض لك المتاح فوراً."
        : "Welcome to FreshCart! Ask me about any product or budget and I'll show you what's available.",
      suggestedProducts: [],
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
