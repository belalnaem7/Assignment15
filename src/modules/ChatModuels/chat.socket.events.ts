
import { AucthSocket } from "../gateWay/gateway";
import { ChatSocketService } from "./chat.socket.service";





export class ChatEvents{
    private readonly chatSocketService=new ChatSocketService()
    sendMessage=async(socket:AucthSocket)=>{
        socket.on('sendMessage',(data)=>{
            this.chatSocketService.sendMessage(socket,data)
        })  
    }
}