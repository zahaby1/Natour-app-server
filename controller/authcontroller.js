import {  user } from "../model/user.model.js";
import jwt from 'jsonwebtoken'
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";
import bcrypt from 'bcrypt'
import { sendEmail } from "../utils/sendEmail.js";
import crypto from 'crypto'

const signToken=(id)=>{
    return  jwt.sign({id},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRE_IN})
}

const creatSendToken=(user,statusCode,res)=>{
    const Token= signToken(user._id)
    const cookieOptions={
        expires: new Date(Date.now() + process.env.JWT_COOCKIE_EXPIRE_IN * 24 * 60 * 60 * 1000),
        httpOnly:true
    }
    if (process.env.NODE_ENV==='production') {
        cookieOptions.secure=true
    }

    res.cookie('jwt',Token,cookieOptions)
    user.password=undefined
        res.status(statusCode).json({
            status:"success",
            Token,
            Data:{
                user
            }
        })
}

export const signUp=catchAsync(async(req,res,next)=>{
    const {name,email,password,passwordConfirm,role}=req.body
        const newUser=await user.create({name,email,password,passwordConfirm,role})
        creatSendToken(newUser,200,res)

})

export const login=catchAsync(async(req,res,next)=>{
    const {email,password}=req.body
    if (!email||!password) {
        return next(new AppError('please provide email and password',400))
    }
        const newUser=await user.findOne({email}).select("+password")
        const ispassMatch=await bcrypt.compare(password ,newUser.password)
        if (!newUser||!ispassMatch) {
            return next(new AppError('invalid email or password',401))
        }
        creatSendToken(newUser,200,res)
})

export const protect=catchAsync(async(req,res,next)=>{
    let Token = req.headers.authorization;
    console.log(req.headers);
    if (req.headers.authorization.startsWith('Bearer')) {
        Token=req.headers.authorization.split(' ')[1]
    }
    console.log(Token);
    
    if (!Token) {
        return next(new AppError('please login to access', 401))
    }

    const decoded= jwt.verify(Token,process.env.JWT_SECRET)
    console.log(decoded);
    const frishuser= await user.findById(decoded.id)
    if (!frishuser) {
        return next(new AppError('this user is invalid token please login again',401))
    }
    req.user=frishuser
    next()
})

export const restrictTo=(...roles)=>{
    return (req,res,next)=>{
        if (!roles.includes(req.user.role)) {
            return next(new AppError("you do not have permission to perform this action",403))
        }
        next()
    }
}


export const forgetPassword=catchAsync(async(req,res,next)=>{
    const checkUser=await user.findOne({email:req.body.email}).select('+password')
    if (!checkUser) {
        return next(new AppError("there is no user with email address",404))
    }

    const resetToken= checkUser.createPasswordResetToken()
    await checkUser.save({validateBeforeSave: false })
    const resetUrl=`${req.protocol}://${req.get('host')}/users/resetPassword/${resetToken}`
    const message = `Forgot your password? Submit a PATCH request with your new password and passwordConfirm to: ${resetUrl}.
        If you didn't forget, please ignore this email.`;
    
    try {
        await sendEmail({
            email:checkUser.email,
            subject:'your password reset token (valid for 10 min)',
            message:message
        })
        res.status(200).json({
            status:"success",
            message:"token sent to email"
        })
    } catch (error) {
        checkUser.passwordResetToken=undefined
        checkUser.passwordResetExpires=undefined
        await checkUser.save({validateBeforeSave: false })
        return next(new AppError("there was an error with sending email, please try later ",500))
    }
})


export const resetPassword=catchAsync(async(req,res,next)=>{
const hashToken=crypto.createHash('sha256').update(req.params.token).digest('hex')
    const resetuser= await user.findOne({passwordResetToken:hashToken, passwordResetExpires:{$gt:Date.now()}}).select('+password')
    if (!resetuser) {
        return next(new AppError("token expired",400))
    }
    resetuser.password=req.body.password
    resetuser.passwordConfirm=req.body.passwordConfirm
    resetuser.passwordResetExpires=undefined
    resetuser.passwordResetToken=undefined
    await resetuser.save()
    creatSendToken(resetuser,200,res)
})


export const updateUserPassword=catchAsync(async(req,res,next)=>{
    const updateduser= await user.findById(req.user.id).select('+password')
    if (!(await updateduser.correctPassword(req.body.passwordCurrent,updateduser.password))) {
        return next(new AppError("invalid email or password",400))
    }
    updateduser.password=req.body.password
    updateduser.passwordConfirm=req.body.passwordConfirm

    console.log(req.body.password,req.body.passwordConfirm);
    
    await updateduser.save()
    creatSendToken(updateduser,200,res)
})

