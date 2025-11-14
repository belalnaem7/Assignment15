import { Router } from "express";
import authRouter from "./authModuels/auth.controller.js";
import chatRouter from "./ChatModuels/chat.controller.js";

const router = Router();

router.use('/auth',authRouter)


router.use('/chat',chatRouter)




export default router;