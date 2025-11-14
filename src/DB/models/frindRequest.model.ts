import { model, Schema, Types } from "mongoose";








export interface IFrindRequest {
    from:Types.ObjectId,
    to:Types.ObjectId,
    acceptedAt:Date,
    createdAt:Date,
    updatedAt:Date,
}


const frindRequestSchema = new Schema<IFrindRequest> ( {
    from:{
        type:Schema.Types.ObjectId,
        required:true,
        ref:"User",    
    },
    to:{
        type:Schema.Types.ObjectId,
        required:true,
        ref:"User",   
    },
    acceptedAt:{
        type:Date,
    }
},{
    timestamps:true,
} )


export const FrindRequestModel = model<IFrindRequest>("frindRequest",frindRequestSchema);