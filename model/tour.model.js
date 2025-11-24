
import mongoose, { Schema } from "mongoose";
import slugify from "slugify";
import { user } from "./user.model.js";



const tourSchema=new Schema({
    name:{
        type:String,
        required:[true  ,"tour must have name"],
        unique:true,
        trim:true,
        maxLength:[40, 'name must be less than 40 char'],
        minLength:[10, 'name must be more than 10 char']
    },
    slug:String,
    maxGroubSize:{
        type:Number,
        required:[true ,"tour must have groubsize"]
    },
    duration:{
        type:Number,
        required:[true ,"tour must have duration"]
    },
    difficulty:{
        type:String,
        required:[true ,"tour must have difficulty"],
        enum:{
            values:['easy', 'difficult', 'medium'],
            message: 'DIFFICULTY is between : easy ,difficult , medium'
        }, 
    },
    ratingsAverage:{
        type:Number,
        default:4.5,
        min: [1, 'rating must be above 1.0'],
        max:[5, 'rating must be below 5.0']
    },
    ratingsQuantity:{
        type:Number,
        default:0
    },
    price:{
        type:Number,
        required:[true  ,"tour must have price"],
    },
    priceDiscount:{
        type:Number,
        validate:{
            validator:function(val){
                return val< this.price
            },
            message:'priceDiscount ({value}) must be less than regular price'
        }
    },
    summary:{
        type:String,
        required:[true  ,"tour must have description"],
        trim:true
    },
    description:{
        type:String,
        trim:true
    },
    coverImage:{
        type:String,
        required:[true  ,"tour must have cover image"],
    },
    images:[String],
    createdAt:{
        type:Date,
        default:Date.now()
    },
    startDates:[Date],
    secretTour:{
        type:Boolean,
        default:false
    },
    startlocation:{
        type:{
            type:String,
            default:'point',
            enum:['point']
        },
        coordinates:[Number],
        address:String,
        description:String
    },
    locations:[
        {
            type:{
                type:String,
                default:'point',
                enum:['point']
        },
            coordinates:[Number],
            address:String,
            description:String,
            day:Number
        }
    ],
    guides: [
        {
            type:mongoose.Schema.ObjectId,
            ref:'user'
        }
    ],
    // reviews:[
    //     {
    //         type:mongoose.Schema.ObjectId,
    //         ref:'review'
    //     }
    // ]
},
{
    toJSON:{virtuals:true},
    toObject:{virtuals:true},
})

tourSchema.index({price: 1 , ratingsAverage: -1})
tourSchema.index({slug: 1})

tourSchema.virtual('durationweeks').get(function(){
    return this.duration / 7
})

tourSchema.virtual('reviews',{
    foreignField:"tour",
    localField:"_id",
    ref:"review"
})

tourSchema.pre('save', async function(next){
    const guidepromise= this.guides.map(async id=> await user.findById(id))
    this.guides= await Promise.all(guidepromise)
    next()
})

tourSchema.pre('save', function(next){
    this.slug=slugify(this.name, {lower:true})
    this.start=Date.now()
    next()
})


// tourSchema.pre('find', function(next){
tourSchema.pre(/^find/, function(next){   //include find / findand / findone
    this.find({secretTour:{$ne:true}})
    next()
})

tourSchema.pre(/^find/, function(next){   //include find / findand / findone
    this.populate({
            path:'guides',
            select:'-__v'
        })
    next()
})

//aggregation midelware
tourSchema.pre('aggregate', function(next){   
    this.pipeline().unshift({$match:{secretTour:{$ne:true}}})
    next()
})


export const Tour=mongoose.model("Tour",tourSchema)
