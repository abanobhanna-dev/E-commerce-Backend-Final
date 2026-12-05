import { catchError } from "../../utilities/catchError.js";
import {
  addToWishlistService,
  getWishlistService,
  removeFromWishlistService,
} from "../../services/wishlist.services.js";

const getWishlist = catchError(async (req, res, next) => {
  const wishlist = await getWishlistService(req.user._id);
  res.status(200).json({ message: "success", data: wishlist.products, wishlist });
});

const addToWishlist = catchError(async (req, res, next) => {
  const wishlist = await addToWishlistService(req.user._id, req.body.productId);
  res.status(201).json({ message: "success", data: wishlist.products, wishlist });
});

const removeFromWishlist = catchError(async (req, res, next) => {
  const wishlist = await removeFromWishlistService(req.user._id, req.params.productId);
  res.status(200).json({ message: "success", data: wishlist.products, wishlist });
});

export { getWishlist, addToWishlist, removeFromWishlist };