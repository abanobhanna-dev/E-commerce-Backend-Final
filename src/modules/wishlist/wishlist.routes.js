import express from "express";
import { protectedRoute } from "../authentication/auth.controller.js";
import * as wishlist from "./wishlist.controller.js";

const wishlistRouter = express.Router();

wishlistRouter
  .route("/")
  .get(protectedRoute, wishlist.getWishlist)
  .post(protectedRoute, wishlist.addToWishlist);

wishlistRouter
  .route("/:productId")
  .delete(protectedRoute, wishlist.removeFromWishlist);

export default wishlistRouter;