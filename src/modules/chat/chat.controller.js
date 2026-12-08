import jwt from "jsonwebtoken";
import { userModel } from "../../../database/models/user.model.js";
import {
  getStoreCatalogForAI,
  getUserOrdersForAI,
} from "../../services/chat.services.js";

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";

const formatSuggestedProducts = (ids = [], productById) =>
  ids
    .map((id) => productById.get(String(id)))
    .filter(Boolean)
    .slice(0, 5)
    .map((p) => ({
      _id: p._id,
      id: p._id,
      title: p.title,
      price: p.price,
      priceAfterDiscount: p.priceAfterDiscount,
      rateAvg: p.rateAvg ?? p.ratingsAverage,
      stock: p.stock ?? p.quantity,
      imageCover: p.imageCover,
    }));

function extractRawToken(req) {
  const headerToken = req.headers?.token;
  if (typeof headerToken === "string" && headerToken.trim()) {
    return headerToken.trim();
  }

  const authHeader = req.headers?.authorization;
  if (typeof authHeader === "string" && authHeader.trim()) {
    const cleaned = authHeader.trim();
    if (/^Bearer\s+/i.test(cleaned)) {
      return cleaned.replace(/^Bearer\s+/i, "").trim();
    }
    return cleaned;
  }

  return null;
}

async function resolveOptionalUser(req) {
  const token = extractRawToken(req);
  if (!token || !process.env.SECRET_KEY) {
    return { user: null, isAuthenticated: false };
  }

  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    const userId = decoded?.id || decoded?._id || decoded?.userId;
    if (!userId) {
      return { user: null, isAuthenticated: false };
    }

    const user = await userModel.findById(userId).lean();
    if (!user) {
      return { user: null, isAuthenticated: false };
    }

    if (user.passwordChangeAt && decoded?.iat) {
      const changePasswordDate = parseInt(
        new Date(user.passwordChangeAt).getTime() / 1000,
        10,
      );
      if (changePasswordDate > decoded.iat) {
        return { user: null, isAuthenticated: false };
      }
    }

    return { user, isAuthenticated: true };
  } catch {
    return { user: null, isAuthenticated: false };
  }
}

async function pickAvailableGroqModel(apiKey) {
  if (process.env.GROQ_MODEL?.trim()) {
    return process.env.GROQ_MODEL.trim();
  }

  const res = await fetch(`${GROQ_BASE_URL}/models`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch Groq models: ${res.status}`);
  }

  const data = await res.json();
  const ids = (data?.data || [])
    .map((m) => m.id)
    .filter(
      (id) =>
        id &&
        !/whisper|tts|guard|safeguard|embed|vision|orpheus|playai/i.test(id),
    );

  const preferredPatterns = [
    /llama-3\.3-70b/i,
    /llama-3\.1-70b/i,
    /gpt-oss-120b/i,
    /qwen.*32b/i,
    /llama-4/i,
    /llama-3\.1-8b/i,
    /gemma/i,
  ];

  for (const pattern of preferredPatterns) {
    const match = ids.find((id) => pattern.test(id));
    if (match) return match;
  }

  if (ids.length > 0) return ids[0];
  throw new Error("No active chat models available on this Groq account.");
}

export const chatController = async (req, res) => {
  try {
    const { message } = req.body || {};

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const cleanMessage = message.trim();
    const isArabic = /[\u0600-\u06FF]/.test(cleanMessage);
    const apiKey = process.env.GROQ_API_KEY?.trim();

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "GROQ_API_KEY is missing on the server.",
      });
    }

    const [{ compactCatalog, productById }, modelId, authState] =
      await Promise.all([
        getStoreCatalogForAI(),
        pickAvailableGroqModel(apiKey),
        resolveOptionalUser(req),
      ]);

    const userOrders = authState.isAuthenticated
      ? await getUserOrdersForAI(authState.user._id)
      : [];

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    let groqResponse;
    try {
      groqResponse = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: modelId,
          temperature: 0.1,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "You are the smart shopping and order assistant for FreshCart online store. " +
                "You receive the real store catalog and (when authenticated) the current customer's real orders as JSON. " +
                "Understand the customer's intent naturally in Arabic or English (synonyms, dialects, typos, categories, brands, budgets, cheapest, highest rated, order status, order items, latest order). " +
                "For product questions: select ONLY matching products from `Store Catalog` and put their exact `id` strings in `productIds` (max 5). If nothing matches, return `productIds: []` and apologize politely in the customer's language without suggesting unrelated products. " +
                "For order questions: if `isAuthenticated` is true, answer accurately from `User Orders` (status, totalOrderPrice, paymentMethod, items, orderNumber, createdAt) and return `productIds: []` unless the user also asked for products. If `isAuthenticated` is false, politely ask the customer to log in first to view their orders and return `productIds: []`. If `isAuthenticated` is true and `User Orders` is empty, say they have no orders yet and return `productIds: []`. " +
                "Never invent products, prices, orders, or IDs, and never put raw database IDs in `reply`. " +
                'Respond strictly as JSON: {"reply": "...", "productIds": ["..."]}.',
            },
            {
              role: "user",
              content: JSON.stringify({
                isAuthenticated: authState.isAuthenticated,
                storeCatalog: compactCatalog,
                userOrders,
                customerMessage: cleanMessage,
              }),
            },
          ],
        }),
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!groqResponse.ok) {
      const errText = await groqResponse.text();
      console.error("Groq API error:", groqResponse.status, modelId, errText);
      return res.status(502).json({
        success: false,
        message: "Groq assistant returned an error.",
      });
    }

    const data = await groqResponse.json();
    const rawContent = data?.choices?.[0]?.message?.content || "{}";
    const parsed = JSON.parse(rawContent);

    const suggestedProducts = formatSuggestedProducts(
      Array.isArray(parsed.productIds) ? parsed.productIds : [],
      productById,
    );

    return res.status(200).json({
      success: true,
      reply:
        parsed.reply ||
        (isArabic
          ? "مفيش منتجات مطابقة لطلبك حالياً."
          : "No matching products found."),
      suggestedProducts,
    });
  } catch (error) {
    console.error("Chat Error:", error?.name, error?.message);
    return res.status(500).json({
      success: false,
      message:
        error?.name === "AbortError"
          ? "Groq request timed out, please try again."
          : "Something went wrong with the chatbot",
      error: error?.message,
    });
  }
};
