import { config } from 'dotenv';
config(); 
import { Tour } from "../model/tour.model.js";
import { catchAsync } from "../utils/catchAsync.js";
import Stripe from 'stripe';
import { Bookingmodel } from '../model/booking.model.js';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
console.log('Stripe key:', process.env.STRIPE_SECRET_KEY);

export const getCheckoutSession=catchAsync(async(req,res,next)=>{
 const currentTour= await Tour.findById(req.params.tourId)
 if (!currentTour) return next(new AppError("Tour not found", 404));

 const session= await stripe.checkout.sessions.create({
    payment_method_types:['card'],
    mode: "payment",
    success_url:`${req.protocol}://${req.get('host')}/?tour=${req.params.tourId}&user=${req.user.id}&price=${currentTour.price}`,
    cancel_url:`${req.protocol}://${req.get('host')}/tour/${currentTour.slug}`,
    customer_email:req.user.email,
    client_reference_id:req.params.tourId,
     line_items: [
      {
        name:`${currentTour.name} tour`,
        description:currentTour.summary,
        price_data: {
          currency: 'usd',
          unit_amount: currentTour.price * 100, // السعر بالسنت
          product_data: {
            name: `${currentTour.name} tour`,
            description: currentTour.summary,
            images: [`${req.protocol}://${req.get('host')}/img/tours/${currentTour.coverImage}`],
          },
        },
        quantity: 1,
      },
    ],
 })
 
 res.status(200).json({
     status:'success',
     session
    })
})

// router in view router will make it after finish payment methods

export const createBookingCheckout=catchAsync(async(req,res,next)=>{
  const {tour,user,price}=req.query
  if (!tour&&!user&&!price) return next()
    await Bookingmodel.create({tour,user,price})
  res.redirect(req.originalUrl.split('?')[0])
})

export const createBooking=catchAsync(async(req,res,next)=>{
    const booking=await Bookingmodel.create(req.body)
    res.status(200).json({
        message:"success",
        booking
    })
})


export const getBooking=catchAsync(async(req,res,next)=>{
        const id=req.params.id
        const currentBooking=await Bookingmodel.findById(id).populate("reviews")
        if (!currentBooking) {
            return next(new AppError("no tour found with this ID",404))
        }
        res.status(201).json({
            message:"success",
            currentBooking
        })
})


export const getAllBookings=catchAsync(async(req,res,next)=>{
   let filter={}
    if (req.params.tourId) {
        filter={tour:req.params.tourId}
    }
    const bookings= await Bookingmodel.find(filter)
    
    //send responce
    res.status(200).json({
        message:"success",
        result:bookings.length,
        data:{
            bookings
        }
    })
})

export const updateBooking=catchAsync(async(req,res,next)=>{
          const id=req.params.id
          const currentBooking=await Bookingmodel.findByIdAndUpdate(id,req.body,{new:true,runValidators:true})
          if (!currentBooking) {
              return next(new AppError("no tour found with this ID",404))
          }
          res.status(201).json({
              message:"success",
              currentBooking
          })
})

export const deleteBooking=catchAsync(async(req,res,next)=>{
        const id=req.params.id
        const currentBooking=await Bookingmodel.findByIdAndDelete(id)
        if (!currentBooking) {
            return next(new AppError("no tour found with this ID",404))
        }
        res.status(201).json({
            message:"success",
            currentBooking
        })
})

