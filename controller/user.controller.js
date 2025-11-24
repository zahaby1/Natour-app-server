import { user } from "../model/user.model.js";
import { AppError } from "../utils/appError.js";
import { catchAsync } from "../utils/catchAsync.js";
import multer from "multer";

const multerstorage=multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/img/users')
    },
    filename: (req, file, cb)=>{
        const ext =file.mimetype.split('/')[1]
        cb(null, `users-${req.user.id}-${Date.now()}.${ext}`)
    }
})

const multerFilter=(req, file, cb)=> {
    if (file.mimetype.startsWith("image")) {
        cb(null, true)
        
    }else{
        cb(new AppError('not an image, please upload only images',400))
    }
}

const upload=multer({
    storage:multerstorage,
    fileFilter:multerFilter
})

export const uploadUserPhoto=upload.single('photo')

const filterObj=(obj, ...allowfields)=>{
    const newObj={}
    Object.keys(obj).forEach(el=>{
        if (allowfields.includes(el))  newObj[el]=obj[el]
    })
    return newObj
}

export const getAllUsers=catchAsync(async(req,res)=>{
        const users= await user.find()
    //send responce
    res.status(200).json({
        message:"success",
        result:users.length,
        users
    })
})


export const updateMe=catchAsync(async(req,res,next)=>{
if (req.body.password || req.body.passwordConfirm ) {
    return next(new AppError("can not use this route to update password",400))
}
const filteredBody=filterObj(req.body, 'name','email')
if (req.file) {
    filteredBody.photo=req.file.filename
}
const updateUserData= await user.findByIdAndUpdate(req.user.id,filteredBody,{new:true,runValidators:true})
        console.log(req.file);
    res.status(200).json({
        message:"success",
        updateUserData
    })
})


export const deleteMe=catchAsync(async(req,res,next)=>{
    const deleteeUser= await user.findByIdAndUpdate(req.user.id,{ active:false})
    res.status(200).json({
        message:"success",
    })
})

export const deleteuser=catchAsync(async(req,res,next)=>{
        let id=req.params.id
        const curUser=await user.findByIdAndDelete(id)
        if (!curUser) {
            return next(new AppError("no tour found with this ID",404))
        }
        res.status(201).json({
            message:"success",
            curUser
        })
})

export const updateUser=catchAsync(async(req,res,next)=>{
        const id=req.params.id
        const curUser=await user.findByIdAndUpdate(id,req.body,{new:true,runValidators:true})
        if (!curUser) {
            return next(new AppError("no user found with this ID",404))
        }
        res.status(201).json({
            message:"success",
            curUser
        })
})


export const getUser=catchAsync(async(req,res,next)=>{
        let id=req.params.id||req.user.id
        
        const curuser=await user.findById(id)
        if (!curuser) {
            return next(new AppError("no user found with this ID",404))
        }
        res.status(201).json({
            message:"success",
            curuser
        })
})






