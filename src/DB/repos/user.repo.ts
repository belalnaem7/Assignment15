
import { Model, ProjectionType, QueryOptions } from "mongoose";
import { IUser } from "../../modules/userModuels/user.types";
import { DBRepo } from "../models/DBRepo";
import { UserModel } from "../models/user.model";




export class UserRepo extends DBRepo<IUser> {

    constructor(protected override readonly model:Model<IUser> = UserModel) {
        super(model)
    }
    
    findByEmail = async(
        { 
            email,
            projection={},
            options={}
        }
            :{
                email?:string,
                projection?: ProjectionType<IUser>,
                options?: QueryOptions,
            }
        )=>{
        const docs = await this.model.findOne({email},projection,options)

        return docs
    }
}