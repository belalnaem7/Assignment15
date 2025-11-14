import { ChatModel } from './../../DB/models/chat.model';
import { AucthSocket, connectedSockets } from "../gateWay/gateway"
import { ChatRepo } from '../../DB/repos/chat.repo';
import { UserRepo } from '../../DB/repos/user.repo';
import { $Command } from '@aws-sdk/client-s3';



export class ChatSocketService {

    private readonly ChatModel = new ChatRepo()  
    private readonly userModel = new UserRepo()

    sendMessage=async(socket:AucthSocket,data:{
        content:string,
        sendTo:string
    })=>{
        // console.log({x : data});
        const createdBy = socket.user?._id
        const{ content, sendTo } = data
        const to = await this.userModel.findById({id:sendTo})
        if(!to){
            throw new Error('user not found')
        }
        const chat = await this.ChatModel.findOne({
            filter:{
                group:{
                    $exist:false,
                },
                participants:{
                    $all:[createdBy,to._id]
                },
            }    
        })
        if(!chat){
            throw new Error('chat not found')
        }

        await chat.updateOne({
            $push:{
                messages:{
                    content,
                    createdBy 
                }    
            }      
        })
        socket.emit('successMessage',content)
        socket.to(connectedSockets.get(to._id.toString() as string) || []).emit('newMessage',{content,from:{_id:createdBy}})
        
        
    }
}