import { GoogleGenAI, Type } from "@google/genai";
import {
  searchProductsInDb,
  buildSafeFallbackReply,
} from "../../services/chat.services.js";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { timeout: 25000 },
});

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
        description: "Set to true if user asks only for available/in-stock items",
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

async function generateWithRetry(contents, config, models) {
  let lastError;
  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config,
        });
        return { response, model };
      } catch (err) {
        lastError = err;
        const status = err?.status;
        if (status === 400 || status === 401 || status === 403) {
          throw err;
        }
        if (status === 404) {
          break;
        }
        await sleep(1000);
      }
    }
  }
  throw lastError || new Error("Gemini model unavailable");
}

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

export const sendChatMessage = async (req, res, next) => {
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

    const contents = [
      { role: "user", parts: [{ text: cleanMessage }] },
    ];

    const config = {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.1,
      tools: [{ functionDeclarations: [searchProductsTool] }],
    };

    const first = await generateWithRetry(contents, config, MODELS);
    const firstResponse = first.response;
    const functionCall = firstResponse.functionCalls?.[0];

    if (!functionCall || functionCall.name !== "searchProducts") {
      return res.status(200).json({
        status: "success",
        reply: firstResponse.text || "",
        suggestedProducts: [],
      });
    }

    const searchResult = await searchProductsInDb(functionCall.args ?? {});
    const toolPayload = {
      count: searchResult.count,
      products: searchResult.products,
    };

    contents.push(firstResponse.candidates[0].content);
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

    let finalReply = "";
    try {
      const second = await generateWithRetry(contents, config, [first.model]);
      finalReply = second.response.text || "";
    } catch {
      finalReply = buildSafeFallbackReply(toolPayload, isArabic);
    }

    if (!finalReply.trim()) {
      finalReply = buildSafeFallbackReply(toolPayload, isArabic);
    }

    return res.status(200).json({
      status: "success",
      reply: finalReply,
      suggestedProducts: formatSuggestedProducts(searchResult.rawProducts),
    });
  } catch (error) {
    next(error);
  }
};