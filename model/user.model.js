import mongoose, { Schema } from "mongoose";
import validator from "validator";
import bcrypt from 'bcrypt'
const userschema=new Schema({
    name:{
        type:String,
        required:[true, "please enter your name"],
    },
    email:{
        type:String,
        required:[true, "please enter your email"],
        unique:true,
        lowercase:true,
        validate:[validator.isEmail, "enter valid email"]
    },
    photo:{
        type:String,
        default:"default.jpg"
    },
    role:{
        type:String,
        enum:["user","admin","guide","lead-guide"],
        default:"user"
    },
    password:{
        type:String,
        required:[true, "please enter your strong password"],
        minLength:8,
        select:false
    },
    passwordConfirm:{
        type:String,
        required:[true, "please confirm your password"],
        validate:{
            validator: function(el){
                return el===this.password
            }
        }
    },
    passwordChangedAt:Date,
    passwordResetToken:String,
    passwordResetExpires:Date,
    active:{
        type:Boolean,
        default:true
    }
})

userschema.pre('save', async function(next){
    if (!this.isModified('password')) {
        return next()
    }
    this.password=await bcrypt.hash(this.password,12)
    this.passwordConfirm=undefined
    next()
})


userschema.pre(/^find/,function(next){
 this.find({active:{$ne:false}})
    next()
})

userschema.pre('save',function(next){
    if (!this.isModified('password')|| this.isNew) {
        return next()
    }
    this.passwordChangedAt=Date.now()
    next()
})

userschema.methods.correctPassword = async function(
  candidatePassword, // password اللي اليوزر كاتبه
  userPassword      // اللي في الداتا (hashed)
) {
  return await bcrypt.compare(candidatePassword, userPassword);
}


import crypto from 'crypto'
userschema.methods.createPasswordResetToken=function(){
    const resetToken= crypto.randomBytes(32).toString('hex')
    this.passwordResetToken=crypto.createHash('sha256').update(resetToken).digest('hex')
    console.log({resetToken},this.passwordResetToken);
    this.passwordResetExpires= Date.now() + 10*60*1000
    
    return resetToken
}


export const user=mongoose.model('user',userschema)
