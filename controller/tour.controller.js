
import multer from "multer"
import { Tour } from "../model/tour.model.js"
import { ApiFeatured } from "../utils/ApiFeatures.js"
import { AppError } from "../utils/appError.js"
import { catchAsync } from "../utils/catchAsync.js"
import sharp from 'sharp';

const multerstorage=multer.memoryStorage()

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

export const uploadTourPhoto=upload.fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'images', maxCount: 3 }
])

// upload.array('images',5)

export const resize = catchAsync(async (req, res, next) => {
  if (!req.files.coverImage || !req.files.images) return next();

  // ===== Cover Image =====
  const coverFilename = `tour-${req.params.id}-${Date.now()}-cover.jpeg`;
  req.body.coverImage = coverFilename;

  await sharp(req.files.coverImage[0].buffer)
    .resize(2000, 1333)
    .toFormat("jpeg")
    .jpeg({ quality: 90 })
    .toFile(`public/img/tours/${coverFilename}`);


  // ===== Other Images =====
  req.body.images = [];

  await Promise.all(
    req.files.images.map(async (file, i) => {
      const filename = `tour-${req.params.id}-${Date.now()}-${i + 1}.jpeg`;

      await sharp(file.buffer)
        .resize(2000, 1333)
        .toFormat("jpeg")
        .jpeg({ quality: 90 })
        .toFile(`public/img/tours/${filename}`);

      req.body.images.push(filename);
    })
  );

  next();
});


export const createTour=catchAsync(async(req,res,next)=>{
    const newTour=await Tour.create(req.body)
    res.status(200).json({
        message:"success",
        newTour
    })
})

export const eliastoptour=(req,res,next)=>{
    req.query.limit='5'
    req.query.sort='-ratingAverage,price'
    req.query.fields='name,price,ratingsAverage,summary,difficulty'
    next()
}


export const getTours= catchAsync(async(req,res,next)=>{
    
    //excute query0
    const featurdApi = new ApiFeatured(Tour.find(),req.query)
    .filter()
    .sort()
    .select()
    .pagination()
    const Tours= await featurdApi.query
    
    //send responce
    res.status(200).json({
        message:"success",
        result:Tours.length,
        Tours:Tours
    })
})


export const gettourbyId=catchAsync(async(req,res,next)=>{
        const id=req.params.id
        const newTour=await Tour.findById(id).populate("reviews")
        if (!newTour) {
            return next(new AppError("no tour found with this ID",404))
        }
        res.status(201).json({
            message:"success",
            newTour
        })
})

export const updateTour=catchAsync(async(req,res,next)=>{
        const id=req.params.id
        const newTour=await Tour.findByIdAndUpdate(id,req.body,{new:true,runValidators:true})
        if (!newTour) {
            return next(new AppError("no tour found with this ID",404))
        }
        res.status(201).json({
            message:"success",
            newTour
        })
})

export const deleteTour=catchAsync(async(req,res,next)=>{
        const id=req.params.id
        const newTour=await Tour.findByIdAndDelete(id)
        if (!newTour) {
            return next(new AppError("no tour found with this ID",404))
        }
        res.status(201).json({
            message:"success",
            newTour
        })
})

export const tourstats=catchAsync(async(req,res,next)=>{
        
        const stats=await Tour.aggregate([
            {
                $match:{ratingsAverage:{$gte:4.5}}
            },
            {
                $group:{
                    _id:'$difficulty',
                    numtours:{$sum:1},
                    avgrating:{$avg:'$ratingsAverage'},
                    numrating:{$sum:'$ratingsQuantity'},
                    aveprice:{$avg:'$price'},
                    minprice:{$min:'$price'},
                    maxprice:{$max:'$price'},
                }
            }
        ])
        res.status(201).json({
            message:"success",
            stats
        })
})

export const plan=catchAsync(async(req,res,next)=>{
        const year=req.params.year
        const plan=await Tour.aggregate([
            {
                $unwind:'$startDates'
            },
            {
                $match:{startDates:{$gte:new Date(`${year}-01-01`),$lte:new Date(`${year}-12-31`)}}
            },
            {
                $group:{
                    _id:{$month:'$startDates'},
                    tours:{$push:'$name'},
                    numtourstarts:{$sum:1},
                },
            },
            {
                $addFields:{
                    month:'$_id'
                },
            },
            {
                $project:{
                _id:0
                }
            }
            
        ])
        console.log(plan);
        
        res.status(201).json({
            message:"success",
            plan
        })

})
