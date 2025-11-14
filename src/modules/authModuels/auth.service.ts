import { UserModel } from './../../DB/models/user.model';
import type { NextFunction, Request,Response } from "express";
import { confirmEmailDto, loginDto, resendOtpDto, SignDto } from "./auth.DTO";
import { HUserDocument } from "../userModuels/user.types";
import { ApplicationErorr, InValidCredentialException, InvalidOtpException, InvalidTokenException, NotFoundException, NotValidException, NotVerifiedException, OtpExpiredException } from "../../utils/errors/types";
import { UserRepo } from "../../DB/repos/user.repo";
import { hash } from "../../utils/security/hash";
import { successHandler } from "../../utils/security/successHandler";
import { template } from "../../utils/email/generateHTML";
import { createOTP } from "../../utils/email/creatOTP";
import { EMAIL_EVENTS_ENUM, emailEmitter } from "../../utils/email/email.events";
import { compare } from 'bcrypt';
import { generateToken } from "../../utils/security/token";
import { deccodeToken, TokenTypesEnum } from "../../middleware/auth.middleware";
import { uploadeFile } from "../../utils/multer/s3.services";
import { FrindRequestRepo } from "../../DB/repos/frindReq.repo";
import { NoSuchUpload } from '@aws-sdk/client-s3';



export class AuthServices {

    private userModel = new UserRepo
    private friendModel = new FrindRequestRepo

     signUp = async(req:Request, res:Response, next:NextFunction):Promise<Response> =>{
        const { 
            firstName,
            lastName,
            age,
            phone,
            email,
            password,
            
        }:SignDto = req.body;

        const isEmailExist = await this.userModel.findByEmail({email})
        if (isEmailExist) {
            throw new ApplicationErorr('email already exist' , 400)
        }
        const otp = createOTP();
        const user = await this.userModel.create({
            doc:{
                firstName,
                lastName,
                email,
                password:await hash(password),
                age: age as number,
                phone: phone as string,
                emailOtp:{
                    otp: await hash(otp),
                    expiredAt:new Date(Date.now() + 30 * 1000)
                }
            }
        })

        const html = template({
            code:otp,
            name:`${firstName} ${lastName}`,
            subject:"Verify your email"
        })

        emailEmitter.publish(EMAIL_EVENTS_ENUM.VERIFY_EMAIL,{
            to:email,
            subject:"Verify your email",
            html
        })

        
        return successHandler({res , data: user , })
    }

    confirmEmail = async(req:Request, res:Response, next:NextFunction):Promise<Response>=>{
        const {
            email,
            otp
        }:confirmEmailDto = req.body

        const user =await this.userModel.findByEmail({ email })
        if(!user){
            throw new NotFoundException("email not found")
        }
        if(user.isVerified){
            throw new ApplicationErorr('email alredy verifyd' , 404)
        }

        if(!user.emailOtp.otp){
            throw new ApplicationErorr("otp not found " ,400)
        }
        //10.5   -now
        //10.3   -exp
        const isExpired = user.emailOtp.expiredAt <= new Date(Date.now())

        if(isExpired){
            throw new OtpExpiredException()
        }
        const isValidOtp = await compare(otp,user.emailOtp.otp)
        if(!isValidOtp){
            throw new NotValidException()
        }
        await user.updateOne({
            $unset:{
                emailOtp:""
            },
            isVerified:true,
        })



        return successHandler({res})
    }

    resendOtp = async (req:Request , res:Response):Promise<Response>=>{
        const {
            email
        }:resendOtpDto = req.body;


        const user =await this.userModel.findByEmail({ email })
        if(!user){
            throw new NotFoundException("email not found")
        }
        if(user.isVerified){
            throw new ApplicationErorr('email alredy verifyd' , 404)
        }

        const isExpired = user.emailOtp.expiredAt <= new Date(Date.now())
        if(isExpired){
            throw new ApplicationErorr("otp not expired " , 400)
        }
       
        const otp = createOTP()
        const html = template({
            code:otp,
            name:`${user.firstName} ${user.lastName}`,
            subject:"resend Otp"
        })

        emailEmitter.publish(EMAIL_EVENTS_ENUM.VERIFY_EMAIL,{
            to:email,
            subject:"Verify your email",
            html
        })
        await user.updateOne({
            $set:{
                emailOtp:{
                    otp:await hash(otp),
                    expiredAt:new Date(Date.now() + 30 * 1000)
                }
            },
            
        })


        return successHandler({ res })
    }
    
    login = async(req:Request , res:Response):Promise<Response>=>{

        const {
            email,
            password,
        }:loginDto = req.body;

        const user = await this.userModel.findByEmail({email});
        if(!user){
            throw new InValidCredentialException()
        }

        const isValidPassword = await compare(password , user.password)
        if(!isValidPassword){
            throw new InValidCredentialException()
        }

        const accessToken = generateToken({
            payload:{
                _id:user._id,
            },
            signature:process.env.ACCESS_SIGNATURE as string,
            options:{expiresIn:'1 Hour'}
        });
        
        const refreshToken = generateToken({
            payload:{
                _id:user._id,
            },
            signature:process.env.REFRESH_SIGNATURE as string,
            options:{expiresIn:'7 Days'}
        });




        return successHandler({ res , data:{accessToken,refreshToken}})
    }

    refreshToken = async (req:Request , res:Response):Promise<Response>=>{

        const { 
            authorization
        } = req.headers;

        const user = await deccodeToken({authorization:authorization as string , tokenTypes:TokenTypesEnum.REFRESH })
        const accessToken = generateToken({
            payload:{
                _id:user._id,
            },
            signature:process.env.ACCESS_SIGNATURE as string,
            options:{expiresIn:'1 Hour'}
        })

        return successHandler({res,data:{accessToken}})
    }

    m = async(req:Request , res:Response)=>{
        let user:HUserDocument = res.locals.user 
        user =await user.populate([
            {
                path:"friends",
                select:"-password"
            }
        ]) 
        
        return successHandler({ res ,data:user })
    }

    forgetPassword = async(req:Request , res:Response)=>{
        const { email }= req.body;

        const user = await this.userModel.findByEmail({ email });
        if(!user){
            throw new NotFoundException(" email not found ")
        }

        if(!user.isVerified){
            throw new NotVerifiedException()
        }
        const otp = createOTP()
        const subject = 'Forget Password'
        const html = template({
            code:otp,
            name:`${user.firstName} ${user.lastName}`,
            subject:subject,            
        })
        emailEmitter.publish(EMAIL_EVENTS_ENUM.RESET_PASSWORD,{
            to:email,
            subject,
            html
        })
        await user.updateOne({
            passwordOtp:{
                otp:await hash(otp),
                expiredAt:new Date(Date.now() + 30 * 1000)
            }
        })

        return successHandler({res , message:"check you email"})
    }

    resetForgetPassword = async(req:Request , res:Response)=>{
        const {email , otp ,password} = req.body;
         const user = await this.userModel.findByEmail({ email });
        if(!user){
            throw new NotFoundException(" email not found ")
        }

        if(!user.isVerified){
            throw new NotVerifiedException()
        }
        const isExpired = user.passwordOtp.expiredAt <= new Date(Date.now())
        if(isExpired){
            throw new OtpExpiredException()
        }
        if(!user.passwordOtp?.otp){
            throw new ApplicationErorr("user forget password first",400)
        }
        const isValidOtp = await compare(otp,user.passwordOtp.otp)
        if(!isValidOtp){
            throw new InvalidOtpException()
        }
        const hashPassword = await hash(password)
        await user.updateOne({
            password:hashPassword,
            $unset:{
                passwordOtp:1
            }
        })

        return successHandler({ res })
    }
    
    profileImage = async(req:Request , res:Response)=>{
        const file = req.file as Express.Multer.File
        const user = res.locals.user as HUserDocument
        // const path = await uploadeFile({
        //     file,
        //     path: `${user._id}/profileImage`,
        // })
        // user.profileImage = path as string
        // await user.save()

        return successHandler({ res })
    }

    sendFriedRequest = async(req:Request, res:Response)=>{
        const { to } = req.body;
        const authUser:HUserDocument = res.locals.user
        const from = authUser._id
        if(to.toString()==from.toString){
            throw new ApplicationErorr("You can not send request to yourself",400)
        }
        if(!await this.userModel.findById({
            id:to
        })){
            throw new NotFoundException("user not found")
        }
        const isFriends = await this.friendModel.findOne({
            filter:{
                $or:[
                    {from:from,to:to},
                    {from:to ,to:from},
                ]
            }   
        })
        if(isFriends){
            throw new ApplicationErorr("you are already friends",400)
        }
        const friendRequest = await this.friendModel.create({
            doc:{
                from,
                to,
            }
        })
        return successHandler({ res , data:friendRequest})
    }
   
    acceptFrindRequest = async(req:Request,res:Response)=>{

        const authUser: HUserDocument = res.locals.user
        const{ id } =req.params as { id:string}
        const friendRequest = await this.friendModel.findOne({ 
            filter:{
                _id:id,
                to:authUser._id,
                acceptedAt:{
                    $exists:false
                }
        } })
        if(!friendRequest){
            throw new NotFoundException('frirend request not found')
        }
        await friendRequest.updateOne({acceptedAt:new Date()})

        await this.userModel.findOneAndUpdate({
            filter:{
                _id: friendRequest.to
            },
            update:{
                $addToSet:{
                    friends: friendRequest.from
                }
            } 
        })

        await this.userModel.findOneAndUpdate({
            filter:{
                _id: friendRequest.from
            },
            update:{
                $addToSet:{
                    friends: authUser._id
                }
            } 
        })


        return successHandler({ res })

    }



}
