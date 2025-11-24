
import Router from 'express'
import { forgetPassword, login, protect, resetPassword, signUp,  updateUserPassword } from '../controller/authcontroller.js'
import { deleteMe, deleteuser, getAllUsers, getUser, updateMe, updateUser, uploadUserPhoto } from '../controller/user.controller.js'

const userRouter=Router()
userRouter.post('/signup',signUp)
userRouter.post('/login',login)
userRouter.post('/forgetPassword',forgetPassword)
userRouter.patch('/resetPassword/:token',resetPassword)
userRouter.patch('/updateMyPassword',protect,updateUserPassword)
userRouter.get('/',getAllUsers)
userRouter.patch('/updateMe',protect,uploadUserPhoto,updateMe)
userRouter.delete('/deleteMe',protect,deleteMe)
userRouter.delete('/:id',protect,deleteuser)
userRouter.patch('/:id',protect,updateUser)
userRouter.get('/me',protect,getUser)
userRouter.get('/:id',getUser)


export default userRouter

