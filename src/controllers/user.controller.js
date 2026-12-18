import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import jwt from "jsonwebtoken"



const generateAccessAndRefreshToken = async(userId) => {
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken
        await user.save({validateBeforeSave: false})

        return { accessToken, refreshToken }

    } catch (error) {
        throw new ApiError(500, "token generation failed")
    }
}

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


const loginUser = asyncHandler(async (req, res) => {
    // get email or username and password
    // check if user exists with that email or password or not
    // if exists check password and use bcrypt.compare
    // access and refresh token
    // send cookies
    // send response for successfully login

    const { email, username, password } = req.body

    if(!(username || email)) {
        throw new ApiError(400, "username or email is required")
    }

    // let user;

    // if(username) {
    //     user = User.findOne({ username })
    // } else if(email) {
    //     user = User.findOne({ email })
    // }

    const user = await User.findOne({
        $or: [{username}, {email}]
    })

    if(!user) {
        throw new ApiError(400, "user not exists")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)

    if(!isPasswordValid) {
        throw new ApiError(401, "Password incorrect")
    }

    const { refreshToken, accessToken } = await generateAccessAndRefreshToken(user._id)

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

    const options = {
        httpsOnly: true,
        secure: true
    }


    res.status(201)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(
            200,
            {
                user: loggedInUser, refreshToken, accessToken
            },
            "user logged In successfully"
        )
    )
})

const logoutUser = asyncHandler(async (req, res) => {
    // clear cookies
    // reset the refreshToken

    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set: {refreshToken: undefined}
        },
        {
            returnDocument: "after"
        }
    )

    const options = {
        httpsOnly: true,
        secure: true
    }

    res.status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged Out successfully"))

        
})


const refreshAccessToken = asyncHandler(async (req, res) => {
    // get current refresh token from cookies
    // get user's refresh token from db
    // compare both
    // if incorrect -> unauthorized access
    // else -> generate new access and refres token
    // set new token to cookies and db

    const incomingRefreshToken = req.cookies.refreshToken || req.header("Authorization")?.replace("Bearer ", "")
    console.log("got the token")

    if(!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized Access")
    }

    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)

        const user = await User.findById(decodedToken?._id)

        if(!user) {
            throw new ApiError(401, "Invalid Refresh Token")
        }

        const { accessToken, refreshToken: newRefreshToken } = await generateAccessAndRefreshToken(user?._id)

        const options = {
            httpsOnly: true,
            secure: true
        }

        res.status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", newRefreshToken, options)
        .json(new ApiResponse(200, "tokens refreshed successfully"))

    } catch(error) {
        throw new ApiError(400, error?.message || "Invalid Refresh Token - new tokes generation failed")
    }
})


const changeCurrentPassword = asyncHandler(async (req, res) => {
    // get the current user
    // verify the current user
    // get new password
    // update the password in db
    // logout  
    
    const {oldPassword, newPassword} = req.body
    const user = await User.findById(req.user?._id)
    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

    if(!isPasswordCorrect) {
        throw new ApiError(400, "Invalid old password")
    }

    user.password = newPassword
    await user.save({validateBeforeSave: false})

    await logoutUser()
    return res.status(200).json(new ApiResponse(200, {}, "Password changed successfully"))

})


const getCurrentUser = asyncHandler(async (req, res) => {
    const user = req.user

    if(!user) {
        throw new ApiError(401, "Unauthorized request")
    }

    return res.status(200).json(new ApiResponse(200, {user}, "user fetched successfully"))
})

export {registerUser, loginUser, logoutUser, refreshAccessToken, changeCurrentPassword, getCurrentUser}
