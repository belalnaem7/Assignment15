import { ObjectCannedACL, PutObjectCommand } from "@aws-sdk/client-s3"
import { StoraeInEnum } from "./multer"
import {createReadStream} from "fs"
import { s3 } from "./s3.config"








export const uploadeFile = async ({
    storeIn= StoraeInEnum.memory,
    Bucket = process.env.BUCKET_NAME as string,
    ACL = 'private',
    path = "general",
    file
}:{
    storeIn:StoraeInEnum,
    Bucket?: string,
    ACL?: ObjectCannedACL,
    path?: string,
    file: Express.Multer.File,
})=>{
    const command = new PutObjectCommand({
        Bucket,
        ACL,
        Key:`${process.env.APPLICATION_NAME}/${path}/${file.originalname}`,
        Body: 
            storeIn == StoraeInEnum.memory? file.buffer : createReadStream(file.path),
        ContentType : file.mimetype
    })

    await s3().send(command)
    return command.input.Key
}