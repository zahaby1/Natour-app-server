import { Bookingmodel } from "../model/booking.model.js";
import { Tour } from "../model/tour.model.js";
import { catchAsync } from "../utils/catchAsync.js";



export const getAccount= catchAsync(async(req,res,next)=>{

})


export const getMyTours= catchAsync(async(req,res,next)=>{
    //finding bbooking
    const bookings= await Bookingmodel.find({user:req.user.id})
    // finding tours
    const tourId= bookings.map(el=>el.tour)
    const tours= await Tour.find({_id:{$in:tourId}})

    res.status(200).render('overview',{
        title:'my tours',
        tours
    })
})