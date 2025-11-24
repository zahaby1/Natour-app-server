import { AppError } from "../utils/appError.js"

const handlerCastError=(err)=>{
    const message=`invalid ${err.path}: ${err.value}`
    return new AppError(message,400)
}

const sendErrorDev=(err,res)=>{
        res.status(err.statusCode).json({
        status:err.status,
        message:err.message,
        stack:err.stack
    })
}

const sendErrorProd=(err,res)=>{
    //operational error send message to client
    if (err.isOperational) {
        res.status(err.statusCode).json({
        status:err.status,
        message:err.message
    })
    //programing or other unknown error
    }else{
        res.status(500).json({
        status:'error',
        error:err,
        message:'something went wrong'
    })
    }
}

export const globalErrorHandler=(err,req,res,next)=>{
    err.statusCode=err.statusCode ||  500
    err.status=err.status|| "error"
    if (process.env.NODE_ENV==="development") {
        sendErrorDev(err,res)
    }else if(process.env.NODE_ENV==="production"){
        let error={...err}
        error.message = err.message;
        error.name = err.name;
        console.log(error);
        
        if (error.name==="CastError") error=handlerCastError(error)
            sendErrorProd(error,res)
    }
}
