import { chatWithBot } from "../../services/chat.services.js";

export const chatController = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const { reply, suggestedProducts } = await chatWithBot(message, history);

    res.status(200).json({
      success: true,
      reply,
      suggestedProducts,
    });
  } catch (error) {
    console.error("Chat Error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong with the chatbot",
      error: error.message,
    });
  }
};