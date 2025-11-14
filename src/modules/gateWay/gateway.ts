import { Server as HttpServer } from"node:http" 
import {Server , Socket} from "socket.io"
import { deccodeToken } from "../../middleware/auth.middleware"
import { HydratedDocument } from "mongoose"
import { IUser } from "../userModuels/user.types"
import { ChatGateway } from "../ChatModuels/chat.gateway"
export interface AucthSocket extends Socket{
    user?:HydratedDocument<IUser>
}

export const connectedSockets = new Map<string , string[]>()

export const initialize = (httpServer:HttpServer)=>{
    const chatGateway = new ChatGateway()
    const io = new Server(httpServer,{
        cors:{
            origin:"*"
        }
        
    });
    io.use(async(socket:AucthSocket,next:any)=>{
        try {
            const user = await deccodeToken({authorization:socket.handshake.auth.authorization as string})
            socket.user = user
            next()
            
        } catch (error) {
            next(new Error("unauthorization"))
        }
    })



    io.on('connect',(socket:AucthSocket) => {
        // console.log(socket.user);
        const currentSockets = connectedSockets.get(socket.user?._id.toString() as string) || []
        currentSockets.push(socket.id)

        connectedSockets.set(socket.user?._id.toString() as string, currentSockets)

        chatGateway.reqister(socket)
    })
    // console.log(0);
}