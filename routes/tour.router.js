
import {Router} from 'express'
import { createTour, deleteTour, eliastoptour, gettourbyId, getTours, plan, resize, tourstats, updateTour, uploadTourPhoto } from '../controller/tour.controller.js'
import { protect, restrictTo} from '../controller/authcontroller.js'
import reviewRouter from './review.router.js'
import bookingRouter from './booking.route.js'
const tourRouter=Router()

// nested routes
tourRouter.use("/:tourId/reviews",reviewRouter)
tourRouter.use("/:tourId/bookings",bookingRouter)

tourRouter.post('/',createTour)
tourRouter.get('/tour-stats',tourstats)
tourRouter.get('/plan/:year',plan)
tourRouter.get('/',protect,getTours)
tourRouter.get('/top-5-cheap',eliastoptour,getTours)
tourRouter.get('/:id',gettourbyId)
tourRouter.patch('/:id',uploadTourPhoto,resize,updateTour)
tourRouter.delete('/:id',protect,restrictTo("admin","lead-guide"),deleteTour)

export default tourRouter
