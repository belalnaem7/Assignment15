import { UserModel } from './DB/models/user.model';
import  express, {type NextFunction, type Request ,type  Response}  from "express"
import router from "./modules/routes";
import { IError } from "./utils/errors/types";
import connectDB from "./DB/config/connectDB";
import cors from 'cors'
import { initialize } from './modules/gateWay/gateway';


const app = express();

const bootstrap = async()=>{
    const port = process.env.PORT || 5000
    app.use(cors())
    app.use(express.json())
    app.use('/api/v1',router)



    await connectDB()

   
    app.use((err:IError, req:Request, res:Response, next:NextFunction )=>{
        res.status(err.statusCode || 500).json({
            mes:err.message,
            stack:err.stack,
            status: err.statusCode || 500
        })
    })
    
   const server =  app.listen(port ,()=>{
        console.log(`Server is runinng on port ${port}`);
        
    })
    initialize(server)
};

export default bootstrap;