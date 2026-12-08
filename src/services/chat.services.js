import { productModel } from "../../database/models/product.model.js";
import { categoryModel } from "../../database/models/category.model.js";
import { brandModel } from "../../database/models/brand.model.js";
import { orderModel } from "../../database/models/order.model.js";

export const getEffectivePrice = (product) => {
  const price = Number(product?.price ?? 0);
  const discountPrice = Number(product?.priceAfterDiscount ?? 0);
  if (discountPrice > 0 && discountPrice < price) {
    return discountPrice;
  }
  return price;
};

export const getStoreCatalogForAI = async () => {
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

  const productById = new Map();
  const compactCatalog = products.map((p) => {
    const id = String(p._id);
    productById.set(id, p);

    return {
      id,
      title: p.title,
      price: getEffectivePrice(p),
      category: categoryMap.get(String(p.category || p.categories || "")) || "",
      brand: brandMap.get(String(p.brand || "")) || "",
      stock: p.stock ?? p.quantity ?? 0,
      rating: p.rateAvg ?? p.ratingsAverage ?? 0,
    };
  });

  return { compactCatalog, productById };
};

export const getUserOrdersForAI = async (userId) => {
  if (!userId) return [];

  const orders = await orderModel
    .find({ userId })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  return orders.map((order, index) => ({
    orderNumber: `#${String(order._id).slice(-6).toUpperCase()}`,
    orderIndex: index + 1,
    status: order.status,
    totalOrderPrice: order.totalOrderPrice,
    paymentMethod: order.paymentMethod,
    shippingCity: order.shippingAddress?.city || "",
    createdAt: order.createdAt,
    items: (order.orderItems || []).map((item) => ({
      title: item.title,
      quantity: item.quantity,
      price: item.price,
    })),
  }));
};
