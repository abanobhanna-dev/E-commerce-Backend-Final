import { GoogleGenAI, Type } from "@google/genai";
import { productModel } from "../../database/models/product.model.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const searchProductsTool = {
  name: "searchProducts",
  description:
    "Search for products in the store database by keywords, price range, or limit.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: "Search keywords in English" },
      minPrice: { type: Type.NUMBER, description: "Minimum price" },
      maxPrice: { type: Type.NUMBER, description: "Maximum price" },
      limit: { type: Type.NUMBER, description: "Max products (default 6)" },
    },
  },
};

async function searchProducts({ query = "", minPrice, maxPrice, limit = 6 }) {
  const filter = {};

  if (query) {
    filter.$or = [
      { title: { $regex: query, $options: "i" } },
      { description: { $regex: query, $options: "i" } },
    ];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const products = await productModel
    .find(filter)
    .select(
      "title description price priceAfterDiscount stock rateAvg imageCover",
    )
    .limit(limit || 6)
    .lean();

  return products.map((p) => ({
    _id: p._id,
    id: p._id,
    title: p.title,
    price: p.price,
    priceAfterDiscount: p.priceAfterDiscount || null,
    stock: p.stock,
    rateAvg: p.rateAvg || null,
    imageCover: p.imageCover || null,
  }));
}

export const chatWithBot = async (userMessage, history = []) => {
  const config = {
    systemInstruction:
      "أنت مساعد ذكي لمتجر FreshCart. رد بنفس لغة العميل باختصار وود. " +
      "لو السؤال عن منتجات أو أسعار، استخدم أداة searchProducts (حوّل الكلمة للإنجليزية عند البحث في الداتابيز لو المنتجات بالإنجليزي). " +
      "متخترعش منتجات أو أسعار مش موجودة.",
    tools: [{ functionDeclarations: [searchProductsTool] }],
  };

  const contents = [
    ...history,
    { role: "user", parts: [{ text: userMessage }] },
  ];

  const firstResponse = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents,
    config,
  });

  const functionCalls = firstResponse.functionCalls;

  if (functionCalls && functionCalls.length > 0) {
    const call = functionCalls[0];
    if (call.name === "searchProducts") {
      const products = await searchProducts(call.args || {});

      contents.push(firstResponse.candidates[0].content);
      contents.push({
        role: "user",
        parts: [
          {
            functionResponse: {
              name: "searchProducts",
              response: { products },
            },
          },
        ],
      });

      const finalResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config,
      });

      return {
        reply: finalResponse.text,
        suggestedProducts: products,
      };
    }
  }

  return {
    reply: firstResponse.text,
    suggestedProducts: [],
  };
};
