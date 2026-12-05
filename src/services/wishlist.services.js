import { wishlistModel } from "../../database/models/wishlist.model.js";
import { productModel } from "../../database/models/product.model.js";
import { AppError } from "../utilities/AppError.js";

const getWishlistService = async (userId) => {
  const wishlist = await wishlistModel
    .findOne({ userId })
    .populate("products", "title price imageCover ratingsAverage stock");

  if (!wishlist) {
    return { userId, products: [] };
  }

  return wishlist;
};

const addToWishlistService = async (userId, productId) => {
  const product = await productModel.findById(productId);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  let wishlist = await wishlistModel.findOne({ userId });

  if (!wishlist) {
    wishlist = await wishlistModel.create({
      userId,
      products: [product._id],
    });
  } else {
    const alreadyExists = wishlist.products.some(
      (id) => id.toString() === productId.toString()
    );

    if (!alreadyExists) {
      wishlist.products.push(product._id);
      await wishlist.save();
    }
  }

  return await wishlistModel
    .findOne({ userId })
    .populate("products", "title price imageCover ratingsAverage stock");
};

const removeFromWishlistService = async (userId, productId) => {
  const wishlist = await wishlistModel.findOne({ userId });
  if (!wishlist) {
    throw new AppError("Wishlist not found", 404);
  }

  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== productId.toString()
  );

  await wishlist.save();

  return await wishlistModel
    .findOne({ userId })
    .populate("products", "title price imageCover ratingsAverage stock");
};

export {
  getWishlistService,
  addToWishlistService,
  removeFromWishlistService,
};