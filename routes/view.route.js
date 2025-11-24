import {Router} from 'express'
import { protect } from '../controller/authcontroller.js'
import { getAccount, getMyTours } from '../controller/view.controller.js'

const viewRouter=Router()
// viewRouter.get('/tour/:slug',protect,getMyTours)
// viewRouter.get('/login',getMyTours)

viewRouter.get('/me',protect,getAccount)
viewRouter.get('/my-tours',protect,getMyTours)

export default viewRouter
