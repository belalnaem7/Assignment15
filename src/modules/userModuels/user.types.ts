import { HydratedDocument, Types } from "mongoose"

export interface IUser {
    firstName:string
    lastName:string
    email:string
    password:string
    age:number
    phone?:string
    profileImage:string
    coverImages:string[]
    folderId:string
    isVerified:boolean
    changedCredentialsAt:Date
    emailOtp:{
        otp:string,
        expiredAt:Date
    }
    passwordOtp:{
        otp:string,
        expiredAt:Date
    },
    friends:[Types.ObjectId]
     
}

export type HUserDocument = HydratedDocument<IUser>