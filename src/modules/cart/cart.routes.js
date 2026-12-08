import express from "express";
import { protectedRoute } from "../authentication/auth.controller.js";
import * as validateCart from "./cart.validation.js";
import { validate } from "../../middleware/validate.js";
import * as cart from "./cart.controller.js";

const cartRouter = express.Router();

cartRouter
  .route("/")
  .post(
    protectedRoute,
    validate(validateCart.validateAddToCart),
    cart.addToCart,
  )
  .get(protectedRoute, cart.getCart);

cartRouter.route("/applyCoupon").post(protectedRoute, cart.applyCoupon);

cartRouter
  .route("/:productId")
  .put(
    protectedRoute,
    validate(validateCart.validateUpdateCart),
    cart.updateCartItem,
  )
  .delete(
    protectedRoute,
    validate(validateCart.validateRemoveFromCart),
    cart.deleteCartItem,
  );

export default cartRouter;
