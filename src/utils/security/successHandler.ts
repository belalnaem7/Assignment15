import { Response } from 'express';





export const successHandler= ({res, statue=200 , data={},message="Success" } : {res:Response,statue?:number, data?:any , message?:string})=>{
    return res.status(statue).json({ message , data })
}
