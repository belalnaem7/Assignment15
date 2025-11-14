import { Router } from "express";
import { ChatService } from "./chat.service";
import { auth } from "../../middleware/auth.middleware";

const chatRouter = Router({
    mergeParams:true
});

const chatService = new ChatService();


chatRouter.get(
    '/',
    auth,
    chatService.getcChat 
)








export default chatRouter;