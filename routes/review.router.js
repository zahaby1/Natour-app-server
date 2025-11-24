
import {Router} from 'express'
import { createreview, deletereview, getReview, getreviews, updatereview } from '../controller/review.controller.js'
import { protect, restrictTo } from '../controller/authcontroller.js'
const reviewRouter= Router({mergeParams:true})

reviewRouter.get('/',getreviews)
reviewRouter.post('/',protect,restrictTo('user'),createreview)
reviewRouter.delete('/:id',deletereview)
reviewRouter.patch('/:id',updatereview)
reviewRouter.get('/:id',getReview)


export default reviewRouter