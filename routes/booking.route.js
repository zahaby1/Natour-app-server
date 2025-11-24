import {Router} from 'express'
import { createBooking, deleteBooking, getAllBookings, getBooking, getCheckoutSession, updateBooking } from '../controller/booking.controller.js'
import { protect, restrictTo } from '../controller/authcontroller.js'


const bookingRouter= Router({mergeParams:true})

bookingRouter.use(protect)
bookingRouter.get('/checkout-session/:tourId',getCheckoutSession)

bookingRouter.use(restrictTo('admin','lead-guide'))
bookingRouter.get('/',getAllBookings)
bookingRouter.get('/',createBooking)
bookingRouter.delete('/:id',deleteBooking)
bookingRouter.patch('/:id',updateBooking)
bookingRouter.get('/:id',getBooking)

export default bookingRouter
