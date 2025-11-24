import mongoose, { Schema } from "mongoose";


const bookingSchema=new Schema({
    tour:{
            type:mongoose.Schema.ObjectId,
            ref:'tour',
            required:[true,'booking must belong to tour']
        },
    user:{
            type:mongoose.Schema.ObjectId,
            ref:'user',
            required:[true,'booking must belong to a user']
        },
        price:{
            type:Number,
            required:[true,'booking must have price']
        },
    createdAt:{
            type:Date,
            default:Date.now()
        },
    paied:{
            type:Boolean,
            default:true
        }
})

bookingSchema.pre(/^find/, function(next){
    this.populate('user').populate({
        path:'tour',
        select:'name'
    })
    next()
})

export const Bookingmodel= mongoose.model('Booking',bookingSchema)
