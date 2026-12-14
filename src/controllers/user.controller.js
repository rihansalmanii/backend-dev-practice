import { asyncHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"

const registerUser = asyncHandler(async (req, res) => {
    // get user email, password, username
    // validate details
    // search if user already exists or not: email, user
    // check avatar is provided, check images
    // upload them to cloudinary
    // register new user

    const {fullName, email, username, password } = req.body

    console.log(fullName, username, email, password)

    // if(fullName === "") {
    //     throw new ApiError(400, "fullname is required")
    // }

    if([fullName, username, email, password].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "all feilds are required")
    }

})

export {registerUser}
 