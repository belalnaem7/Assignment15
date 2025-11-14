import { ChatEvents } from './chat.socket.events';
import { AucthSocket } from "../gateWay/gateway";




export class ChatGateway {
    private readonly ChatEvents= new ChatEvents()
    reqister = (socket:AucthSocket)=>{
       this.ChatEvents.sendMessage(socket)
    }
}