import { Router } from "express";
import { AuthServices } from "./auth.service";
import validation from "../../middleware/validation.middleware";
import { confirmEmailSchema, loginSchema, resendOtpSchema, signupSchema } from "./auth.validation";
import { auth } from "../../middleware/auth.middleware";
import { multerFile } from "../../utils/multer/multer";
import chatRouter from "../ChatModuels/chat.controller";

const authRouter = Router();

authRouter.use('/:id/chat',chatRouter)

const authService = new AuthServices();


authRouter.post('/signup',validation(signupSchema),authService.signUp)

authRouter.patch("/confirm-email",validation(confirmEmailSchema),authService.confirmEmail )

authRouter.patch("/resend-otp",validation(resendOtpSchema),authService.resendOtp )

authRouter.post('/login',validation(loginSchema),authService.login)

authRouter.post('/refresh-token',authService.refreshToken)

authRouter.get('/m',auth,authService.m)

authRouter.patch('/forget-password',authService.forgetPassword)

authRouter.patch('/reset-forget-password',authService.resetForgetPassword)

authRouter.patch('/profile-Image',auth,multerFile({}).single("image"),authService.profileImage)

authRouter.patch('/send-friend-request',auth,authService.sendFriedRequest)

authRouter.patch('/accept-friend-request/:id',auth,authService.acceptFrindRequest)

export default authRouter;