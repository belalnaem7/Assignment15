import { CreateOptions, Model, ProjectionType, QueryOptions, RootFilterQuery, Types, UpdateQuery } from 'mongoose';
import { IUser } from '../../modules/userModuels/user.types';
import { Type } from '@aws-sdk/client-s3';


export abstract class DBRepo<T> {
    constructor(protected readonly model:Model<T>) {}

    find = async(
        { 
            filter={},
            projection={},
            options={}
        }
            :{
                filter?: RootFilterQuery<IUser>,
                projection?: ProjectionType<IUser>,
               options?: QueryOptions<IUser>,
            }
        )=>{
        const docs = await this.model.find(filter,projection,options)

        return docs
    }
    findOne = async(
        { 
            filter={},
            projection={},
            options={}
        }
            :{
                filter?: RootFilterQuery<IUser>,
                projection?: ProjectionType<IUser>,
               options?: QueryOptions<IUser>,
            }
        )=>{
        const doc = await this.model.findOne(filter,projection,options)

        return doc
    }
    findById = async(
        { 
           id,
            projection={},
            options={}
        }
            :{
                id:Types.ObjectId | string,
                projection?: ProjectionType<IUser>,
               options?: QueryOptions<IUser>,
            }
        )=>{
        const doc = await this.model.findById(id,projection,options)

        return doc
    }

    create = async({ doc}:{
        doc:Partial<T>,
    })=>{
        const createDoc = await this.model.create(doc);
        return createDoc
    }


    findOneAndDelete = async({filter , options={ } }:{
        filter: RootFilterQuery<T>,
        options?: QueryOptions
    })=>{
        const doc =await this.model.findOneAndDelete(filter , options)
        return doc 
    }

    findOneAndUpdate = async({filter , update , options={ }}:{
        filter?: RootFilterQuery<T>,
        update?: UpdateQuery<T>,
        options?: QueryOptions<T> | null

    })=>{
        const doc = await this.model.findOneAndUpdate(filter , update , options)

        return doc
    }
    findByIdAndDelete = async({id , options={ } }:{
        id?: Types.ObjectId | string,
        options?: QueryOptions
        
    })=>{
        const doc =await this.model.findByIdAndDelete(id , options)
        return doc 
    }

    findByIdAndUpdate = async({id , update , options={ }}:{
        id:Types.ObjectId |string ,
        update: UpdateQuery<T>,
        options: QueryOptions<T> | null
    })=>{
        const doc = await this.model.findByIdAndUpdate(id , update , options)

        return doc
    }
    insertMeny = async({ docs }:{
        docs:Array<Partial<T>>
    })=>{
        const createdDocs = await this.model.insertMany(docs)
        return createdDocs
    }
}