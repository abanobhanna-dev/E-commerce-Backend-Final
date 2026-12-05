import express from "express";
import { sendChatMessage } from "./controller.js";
const chatRouter = express.Router();

chatRouter.post("/", sendChatMessage);

export default chatRouter;
