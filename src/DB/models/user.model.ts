import { model, models, Schema } from "mongoose"
import { IUser } from "../../modules/userModuels/user.types";
import { hash } from "../../utils/security/hash";




const userSchema = new Schema<IUser> ({
    firstName:{
        type:String,
        required:true,
    },
    lastName:{
        type:String,
        required:true,
    },
    email:{
        type:String,
        required:true,
        unique:true,
    },
    password:{
        type:String,
        required:true,
    },
    age:{
        type:Number,
        
    },
    phone:{
        type:String,
        required:true,
    },
    profileImage:String,
    coverImages:[String],
    folderId:String,
    isVerified:{
        type:Boolean,
        default:false
    },
    changedCredentialsAt:Date,
    emailOtp:{
        otp:String,
        expiredAt:Date
    },
    passwordOtp:{
        otp:String,
        expiredAt:Date
    },
    friends:{
        type:[Schema.Types.ObjectId],
        default:[],
        ref:"users"
    }
},{
    timestamps:true,
});

// userSchema.pre('save',async function(this,next) {    
//     console.log({ dic:this}); 
//     console.log(this.isDirectModified('emailOtp.otp'));
    

//     if(this.isModified('password')){
//         this.password = await hash(this.password)
//     }
//     console.log("pree save hook call");  
// })

// userSchema.pre('deleteOne',{document:true,query:false},function(next) {
//     console.log(this);
//     next()
// })
// userSchema.pre(['findOne','find'],function(next){
//     this.setQuery({...this.getQuery(),firstName:'test'})
//     console.log(this.getQuery());

//     next()
    
// })
// userSchema.pre('findOneAndUpdate',function(next){
//     // this.setQuery({...this.getQuery(),firstName:'test'})
//     this.setUpdate({
//         ...this.getUpdate(),
//         $inc:{
//             __v: 1
//         }
//     });
//     console.log(this.getUpdate(),this.getOptions());
    

//     next()
     
// })

userSchema.pre('insertMany',function(next,docs){
    console.log({docs});
    next()

})

userSchema.post('insertMany',function(docs,next){
    console.log({docs});
    next()

})

export const UserModel = models.users|| model<IUser>('users',userSchema)



