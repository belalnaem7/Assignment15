
import { Model } from "mongoose";
import { DBRepo } from "../models/DBRepo";

import { FrindRequestModel, IFrindRequest } from "../models/frindRequest.model";




export class FrindRequestRepo extends DBRepo<IFrindRequest> {

    constructor(protected override readonly model:Model<IFrindRequest>  = FrindRequestModel) {
        super(FrindRequestModel)
    }
    
}