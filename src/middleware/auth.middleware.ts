import { Request,Response,NextFunction } from 'express';
import { JwtPayload } from 'jsonwebtoken';
import { verifyToken } from '../utils/security/token';
import { InvalidTokenException } from './../utils/errors/types';
import { UserRepo } from '../DB/repos/user.repo';

export const enum TokenTypesEnum {
    ACCESS = "access",
    REFRESH = "refresh"
}

const userModel = new UserRepo()



export const deccodeToken = async ({
    authorization="" ,
    tokenTypes
    }:{
    authorization:string,
    tokenTypes?:TokenTypesEnum,
}) =>{
    if(!authorization){
        throw new InvalidTokenException()
    }
    if(!authorization.startsWith(process.env.BEARER as string)){
        throw new InvalidTokenException()
    }
    const token: string = authorization.split(' ')[1] as string
    const payload:JwtPayload = verifyToken({
        token,
        signature: tokenTypes == TokenTypesEnum.ACCESS ?
         process.env.ACCESS_SIGNATURE as string
         :process.env.REFRESH_SIGNATURE as string
    })

    const user = await userModel.findById({id : payload._id})
    if(!user){
        throw new InvalidTokenException()
    }
    if(!user.isVerified){
        throw new InvalidTokenException()
    }
    return user
}

export const auth = async(req:Request , res:Response, next:NextFunction )=>{
    const data = await deccodeToken({
        authorization:  req.headers.authorization as string,
        tokenTypes:TokenTypesEnum.ACCESS
    })

    res.locals.user = data
    return next()
}