import  { config } from 'dotenv'
config()
import express from 'express'
import morgan from 'morgan'
import mongoose from 'mongoose'
import tourRouter from './routes/tour.router.js'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import helmet from "helmet";
import mongoSanitize from 'express-mongo-sanitize';
import sanitizeHtml from 'sanitize-html';
import { globalErrorHandler } from './controller/error.controller.js'
import { AppError } from './utils/appError.js'
import userRouter from './routes/user.router.js'
import reviewRouter from './routes/review.router.js'
import bookingRouter from './routes/booking.route.js'
import viewRouter from './routes/view.route.js'

const app=express()

//set security http headers
app.use(helmet());
//development logging
if (process.env.NODE_ENV==='development') {
    app.use(morgan('dev'))
}
//rete limit of requests from same Api
const limiter=rateLimit({
    max:100,
    windowMs:60 * 60 * 1000,
    message:'too many request from this IP, please try again in an hour'
})

app.use('/',limiter)
app.use(cors())

//read data from req.body
app.use(express.json({ limit: '10kb' }))

//data sanitization against no sql query injection
// app.use(mongoSanitize());

//data sanitization against xxs
function sanitizeBody(req, res, next) {
  if (req.body) {
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        req.body[key] = sanitizeHtml(req.body[key], {
          allowedTags: [], // مفيش Tags HTML مسموحة
          allowedAttributes: {}, // مفيش Attributes مسموحة
        });
      }
    });
  }
  next();
}

app.use(sanitizeBody);

const port=process.env.PORT ||5000


const DB=mongoose.connect(`${process.env.DATABASE_LOCAL}`)
.then(()=>{console.log("DB Connecting success")})
.catch(()=>{console.log("error connection");})


app.use('/tours',tourRouter)
app.use('/users',userRouter)
app.use('/reviews',reviewRouter)
app.use('/bookings',bookingRouter)
app.use('/view',viewRouter)

app.use((raq ,res,next)=>{
    next( new AppError(`can not find ${raq.originalUrl} in this server`, 404))
})


app.use(globalErrorHandler)

app.listen(port,()=>{
    console.log(`server is listen on ${port}`);
})

