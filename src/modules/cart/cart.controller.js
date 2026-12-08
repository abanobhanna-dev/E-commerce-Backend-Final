import { cartModel } from "../../../database/models/cart.model.js";
import { AppError } from "../../utilities/AppError.js";
import { catchError } from "../../utilities/catchError.js";
import { productModel } from "../../../database/models/product.model.js";
import {
  addToCartService,
  applyCouponService,
  deleteCartItemService,
  getCartService,
  updateCartItemService,
} from "../../services/cart.services.js";

const addToCart = async (req, res, next) => {
  const cart = await addToCartService(req.user._id, req.body.productId);
  res.status(201).json({ message: "success", cart });
};

const getCart = catchError(async (req, res, next) => {
  const cart = await getCartService(req.user._id);
  res.status(200).json({ message: "success", cart });
});

const updateCartItem = async (req, res, next) => {
  const cart = await updateCartItemService(
    req.user._id,
    req.params.productId,
    req.body.quantity,
  );
  res.status(200).json({ message: "success", cart });
};

const deleteCartItem = async (req, res, next) => {
  const cart = await deleteCartItemService(req.user._id, req.params.productId);
  res.status(200).json({ message: "success", cart });
};

const applyCoupon = catchError(async (req, res, next) => {
  const cart = await applyCouponService(req.user._id, req.body.code);
  res.status(200).json({ message: "success", cart });
});

export { addToCart, getCart, updateCartItem, deleteCartItem, applyCoupon };
