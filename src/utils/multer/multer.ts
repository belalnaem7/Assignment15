import { s3 } from './s3.config';
import multer from 'multer'

export enum StoraeInEnum {
    memory = "memory",
    disk = "disk",

}

export const multerFile = ({
    storeIn = StoraeInEnum.memory,
}:{
    storeIn?:StoraeInEnum
})=>{

    const storage = storeIn == StoraeInEnum.memory ? multer.memoryStorage():multer.diskStorage({})



    return multer({ storage })
}