import { productModel } from "../../database/models/product.model.js";
import { categoryModel } from "../../database/models/category.model.js";
import { brandModel } from "../../database/models/brand.model.js";

const synonymMap = {
  laptop: [
    "لابتوب",
    "لاب توب",
    "لاب",
    "macbook",
    "notebook",
    "كمبيوتر",
    "xps",
    "g15",
    "inspiron",
  ],
  phone: [
    "موبايل",
    "موبايلات",
    "هاتف",
    "تليفون",
    "فون",
    "iphone",
    "galaxy",
    "samsung",
  ],
  headphones: [
    "سماعة",
    "سماعات",
    "هيدفون",
    "ايربودز",
    "airpods",
    "buds",
    "headset",
    "sony",
  ],
  keyboard: ["كيبورد", "لوحة مفاتيح", "mx keys", "mechanical"],
  mouse: ["ماوس", "فأرة", "mx master", "superlight"],
  shoes: [
    "جزمة",
    "حزمة",
    "حذاء",
    "كوتشي",
    "كوتش",
    "سنيكرز",
    "sneakers",
    "ultraboost",
    "samba",
  ],
  clothes: [
    "هدوم",
    "ملابس",
    "تيشيرت",
    "هودي",
    "جاكيت",
    "بنطلون",
    "hoodie",
    "shirt",
    "jacket",
  ],
  books: ["كتاب", "كتب", "رواية", "روايات", "novel", "book"],
};

export const getEffectivePrice = (product) => {
  const price = Number(product?.price ?? 0);
  const discountPrice = Number(product?.priceAfterDiscount ?? 0);
  if (discountPrice > 0 && discountPrice < price) {
    return discountPrice;
  }
  return price;
};

const expandKeywords = (rawKeyword) => {
  const cleaned = String(rawKeyword || "")
    .trim()
    .toLowerCase();
  if (!cleaned) return [];

  const baseParts = cleaned
    .split(/[\s,،/\-]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);

  const expanded = new Set([cleaned, ...baseParts]);

  for (const [engKey, variants] of Object.entries(synonymMap)) {
    const allTerms = [engKey, ...variants];
    const hit = allTerms.some(
      (term) =>
        cleaned === term.toLowerCase() ||
        cleaned.includes(term.toLowerCase()) ||
        baseParts.includes(term.toLowerCase()),
    );
    if (hit) {
      allTerms.forEach((t) => expanded.add(t.toLowerCase()));
    }
  }

  return Array.from(expanded);
};

export const searchProductsInDb = async ({
  keyword,
  minPrice,
  maxPrice,
  inStockOnly = false,
  sortBy = "default",
} = {}) => {
  const [products, categories, brands] = await Promise.all([
    productModel.find().lean(),
    categoryModel.find().select("name _id").lean(),
    brandModel.find().select("name _id").lean(),
  ]);

  const categoryMap = new Map(
    categories.map((c) => [String(c._id), String(c.name || "")]),
  );
  const brandMap = new Map(
    brands.map((b) => [String(b._id), String(b.name || "")]),
  );

  const terms = expandKeywords(keyword);
  const minNum =
    minPrice !== undefined &&
    minPrice !== null &&
    !Number.isNaN(Number(minPrice))
      ? Number(minPrice)
      : null;
  const maxNum =
    maxPrice !== undefined &&
    maxPrice !== null &&
    !Number.isNaN(Number(maxPrice))
      ? Number(maxPrice)
      : null;

  let filtered = products.filter((p) => {
    const effectivePrice = getEffectivePrice(p);

    if (minNum !== null && effectivePrice < minNum) return false;
    if (maxNum !== null && effectivePrice > maxNum) return false;

    if (inStockOnly) {
      const stockVal = p.stock ?? p.quantity;
      if (typeof stockVal === "number" && stockVal <= 0) return false;
    }

    if (terms.length > 0) {
      const catName =
        categoryMap.get(String(p.category || p.categories || "")) || "";
      const brandName = brandMap.get(String(p.brand || "")) || "";
      const searchableText = [p.title, p.description, catName, brandName]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesAnyTerm = terms.some((term) =>
        searchableText.includes(term),
      );
      if (!matchesAnyTerm) return false;
    }

    return true;
  });

  if (sortBy === "price_asc") {
    filtered.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
  } else if (sortBy === "price_desc") {
    filtered.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
  } else if (sortBy === "rating_desc") {
    filtered.sort(
      (a, b) =>
        Number(b.rateAvg ?? b.ratingsAverage ?? 0) -
        Number(a.rateAvg ?? a.ratingsAverage ?? 0),
    );
  }

  const matchedProducts = filtered.slice(0, 10);

  const items = matchedProducts.map((p) => ({
    id: String(p._id),
    title: p.title,
    price: Number(p.price ?? 0),
    priceAfterDiscount:
      p.priceAfterDiscount && Number(p.priceAfterDiscount) > 0
        ? Number(p.priceAfterDiscount)
        : null,
    effectivePrice: getEffectivePrice(p),
    category:
      categoryMap.get(String(p.category || p.categories || "")) || undefined,
    brand: brandMap.get(String(p.brand || "")) || undefined,
    rating: p.rateAvg ?? p.ratingsAverage ?? undefined,
    stock: p.stock ?? p.quantity ?? undefined,
  }));

  return {
    count: filtered.length,
    products: items,
    rawProducts: matchedProducts,
  };
};

export const extractQueryFromMessage = (message = "") => {
  const lower = String(message).toLowerCase();

  let maxPrice;
  const maxMatch = lower.match(
    /(?:تحت|أقل من|اقل من|بحد أقصى|بحد اقصى|under|below|max(?:imum)?)\s*[:\-]?\s*(\d[\d,]*)/i,
  );
  if (maxMatch?.[1]) {
    maxPrice = Number(maxMatch[1].replace(/,/g, ""));
  }

  let minPrice;
  const minMatch = lower.match(
    /(?:فوق|أكثر من|اكثر من|أعلى من|اعلى من|من)\s*(\d[\d,]*)|(?:above|over|min(?:imum)?)\s*[:\-]?\s*(\d[\d,]*)/i,
  );
  const rawMin = minMatch?.[1] || minMatch?.[2];
  if (rawMin) {
    minPrice = Number(rawMin.replace(/,/g, ""));
  }

  let sortBy = "default";
  if (/أرخص|ارخص|cheapest|lowest price|price_asc/.test(lower)) {
    sortBy = "price_asc";
  } else if (/أغلى|اغلى|most expensive|highest price|price_desc/.test(lower)) {
    sortBy = "price_desc";
  } else if (
    /أعلى تقييم|اعلى تقييم|best rated|top rated|rating_desc/.test(lower)
  ) {
    sortBy = "rating_desc";
  }

  const inStockOnly = /متوفر|موجود|in stock|available/.test(lower);

  let keyword = "";
  for (const [engKey, variants] of Object.entries(synonymMap)) {
    const allTerms = [engKey, ...variants];
    if (allTerms.some((term) => lower.includes(term.toLowerCase()))) {
      keyword = engKey;
      break;
    }
  }

  const hasProductIntent =
    Boolean(keyword) ||
    maxPrice !== undefined ||
    minPrice !== undefined ||
    sortBy !== "default" ||
    inStockOnly ||
    /منتج|منتجات|رشح|عايز|محتاج|سعر|بكام|product|products|recommend|buy|price/.test(
      lower,
    );

  return {
    hasProductIntent,
    params: {
      keyword: keyword || undefined,
      minPrice,
      maxPrice,
      inStockOnly,
      sortBy,
    },
  };
};

export const buildSafeFallbackReply = (result, isArabic = true) => {
  const list = result?.products ?? [];
  if (!list.length) {
    return isArabic
      ? "مفيش منتجات مطابقة لبحثك حالياً في FreshCart."
      : "No matching products were found in FreshCart.";
  }

  const lines = list.slice(0, 5).map((p) => {
    const priceText = Number(p.effectivePrice ?? p.price).toLocaleString();
    return isArabic
      ? `- ${p.title} (${priceText} جنيه)`
      : `- ${p.title} (${priceText} EGP)`;
  });

  return isArabic
    ? `لقيت ${result.count} منتج مطابق لطلبك:\n${lines.join("\n")}`
    : `Found ${result.count} matching product(s):\n${lines.join("\n")}`;
};