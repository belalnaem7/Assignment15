import { customAlphabet } from 'nanoid';

export interface IError extends Error {
    statusCode : number
};

export class ApplicationErorr extends Error {
    constructor(msg:string,public statusCode:number, options:ErrorOptions={} ){

        super(msg, options)
    }
}


export class NotFoundException extends ApplicationErorr {
    constructor(msg:string="not found"){
        super(msg , 404)
    }
}

export class OtpExpiredException extends ApplicationErorr {
    constructor(msg:string="otp expired"){
        super(msg , 400)
    }
}

export class NotValidException extends ApplicationErorr {
    constructor(msg:string="not valid otp"){
        super(msg , 400)
    }
}
export class InValidCredentialException extends ApplicationErorr {
    constructor(msg:string="invalid credentials"){
        super(msg , 400)
    }
}
export class InvalidTokenException extends ApplicationErorr {
    constructor(msg:string="invalid token"){
        super(msg , 400)
    }
}
export class InvalidOtpException extends ApplicationErorr {
    constructor(msg:string="invalid Otp"){
        super(msg , 400)
    }
}
export class NotVerifiedException extends ApplicationErorr {
    constructor(msg:string="not verified"){
        super(msg , 400)
    }
}