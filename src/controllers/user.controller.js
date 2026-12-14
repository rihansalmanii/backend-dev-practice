import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import {uploadOnCloudinary} from "../utils/cloudinary.js"

const registerUser = asyncHandler(async (req, res) => {
    // get user email, password, username
    // validate details
    // search if user already exists or not: email, user
    // check avatar is provided, check images
    // upload them to cloudinary
    // register new user

    const {fullName, email, username, password } = req.body


    // if(fullName === "") {
    //     throw new ApiError(400, "fullname is required")
    // }

    // validation
    if([fullName, username, email, password].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "all feilds are required")
    }

    // checking if user exists
    const userExists = await User.findOne({
        $or: [{username}, {email}]
    })

    if(userExists) {
        throw new ApiError(409, "user already exists")
    }

    // checking for images and avatar
    const avatarLocalPath = req.files?.avatar?.[0]?.path
    const coverImageLocalPath = req.files?.coverImage?.[0]?.path

    if(!avatarLocalPath) {
        throw new ApiError(400, "avatar file is missing")
    }

    // upload to cloudinary 
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    if(!avatar) {
        throw new ApiError(400, "avatar file is required")
    }

    let coverImage = null

    if(coverImageLocalPath) {
        coverImage = await uploadOnCloudinary(coverImageLocalPath)
    }


    const registeredUser = await User.create({
        fullName,
        username: username.toLowerCase(),
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email,
        password
    })

    const createdUser = await User.findById(registeredUser._id).select("-password -refreshToken")
    if(!createdUser) {
        throw new ApiError(500, "registration failed")
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser, "user registered successfully")
    )


})

export {registerUser}
 