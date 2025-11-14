import z from 'zod';



export const signupSchema = z.object({
    email:z.email(),
    firstName:z.string(),
    lastName:z.string(),
    age:z.number().optional(),
    phone:z.string().optional(),
    password:z.string(),
    confirmPassword:z.string(),
})
    .superRefine((args,ctx)=>{
        if (args.confirmPassword != args.password) {
            ctx.addIssue({
                code:"custom",
                path:['password','confirmPassword'],
                message:"password must be equel to confirmpassword",

            })
        };
     
    })

export const confirmEmailSchema = z.object({
    email:z.email(),
    otp:z.string().length(6)
})

export const resendOtpSchema = z.object({
    email:z.email(),

})

export const loginSchema = z.object({
    email:z.email(),
    password:z.string(),
})