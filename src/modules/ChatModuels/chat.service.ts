
import { HChatDocument } from "../../DB/models/chat.model";
import { ChatRepo } from "../../DB/repos/chat.repo";
import{Response , Request} from "express"
import { UserRepo } from "../../DB/repos/user.repo";
import { NotBeforeError } from "jsonwebtoken";
import { NotFoundException } from "../../utils/errors/types";
import { successHandler } from "../../utils/security/successHandler";




export class ChatService{
    // privet 
    private readonly chatModel = new ChatRepo();
    private readonly userModel = new UserRepo();


    getcChat = async(req:Request , res:Response)=>{
    
        const authUser:HChatDocument =res.locals.user
        const { id } = req.params as { id:string};
        const friend = await this.userModel.findById({id})
        if(!friend){
            throw new NotFoundException('friend not found')
        }
        let chat = await this.chatModel.findOne({
            filter:{
                group:{
                    $exists:false
                },
                participants:{
                    $all:[authUser._id,friend._id]
                }

            },
            options:{
                populate:[{
                    path:"participants",
                    select:"firstName lastName profileImage"
                }]
            },
            
        })
        if(!chat){
            chat = await this.chatModel.create({
                doc:{
                    participants:[authUser._id,friend._id],
                    createdBy:authUser._id,
                    messages:[],
                }
            })
            chat = await chat.populate('participatints')  
        }
    
        console.log({ chat });
        
        return successHandler({res, data:chat})
    }









}