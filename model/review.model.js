import mongoose, { Schema } from "mongoose";

const reviewSchema=new Schema({
    review:{
        type:String,
        required:[true ,'review can not be empty']
    },
    rating:{
        type:Number,
        min:1,
        max:5
    },
    createdAt:{
        type:Date,
        default:Date.now()
    },
    user:{
        type:mongoose.Schema.ObjectId,
        ref:'user',
        required:[true ,'review must belong to user']
    },
    tour:{
        type:mongoose.Schema.ObjectId,
        ref:'Tour',
        required:[true ,'review must belong to tour']
    },
},
{
    toJSON:{virtuals:true},
    toObject:{virtuals:true},
})



reviewSchema.pre(/^find/, function(next){   //include find / findand / findone
    // this.populate({
    //         path:'tour',
    //         select:'name'
    //     }).populate({
    //         path:'user',
    //         select:'name photo'
    //     })

    this.populate({
            path:'user',
            select:'name photo'
        })

    next()
})

export const review=mongoose.model('review',reviewSchema)
