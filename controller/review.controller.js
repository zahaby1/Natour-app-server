import { review } from "../model/review.model.js"
import { catchAsync } from "../utils/catchAsync.js"



export const getreviews= catchAsync(async(req,res,next)=>{
    let filter={}
    if (req.params.tourId) {
        filter={tour:req.params.tourId}
    }
    const reviews= await review.find(filter)
    
    //send responce
    res.status(200).json({
        message:"success",
        result:reviews.length,
        data:{
            reviews
        }
    })
})


export const createreview=catchAsync(async(req,res,next)=>{
    if (!req.body.tour) req.body.tour=req.params.tourId
    if (!req.body.user) req.body.user=req.user.id
    const newreview=await review.create(req.body)
    res.status(200).json({
        message:"success",
        newreview
    })
})


export const deletereview=catchAsync(async(req,res,next)=>{
        const id=req.params.id
        const delreview=await review.findByIdAndDelete(id)
        if (!delreview) {
            return next(new AppError("no review found with this ID",404))
        }
        res.status(201).json({
            message:"success",
            delreview
        })
})

export const updatereview=catchAsync(async(req,res,next)=>{
        const id=req.params.id
        const curReview=await review.findByIdAndUpdate(id,req.body,{new:true,runValidators:true})
        if (!curReview) {
            return next(new AppError("no review found with this ID",404))
        }
        res.status(201).json({
            message:"success",
            curReview
        })
})

export const getReview=catchAsync(async(req,res,next)=>{
        const id=req.params.id
        const curReview=await review.findById(id)
        if (!curReview) {
            return next(new AppError("no review found with this ID",404))
        }
        res.status(201).json({
            message:"success",
            curReview
        })
})
