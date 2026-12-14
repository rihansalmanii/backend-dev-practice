import {v2 as cloudinary} from 'cloudinary'
import fs from 'fs'

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if(!localFilePath) return null;

        const uploadResponse = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto"
        })

        // file has been uploaded successfully
        console.log("file uploaded successfully on cloudinary")
        fs.unlinkSync(localFilePath)
        return uploadResponse;
    } catch(err) {
        console.log("cloudinary error", err)
        fs.unlinkSync(localFilePath) // removed the locally saved file as the upload operation got failed
        return null;
    }
}

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUDINARY_KEY,
    api_secret: process.env.CLOUDINARY_SECRET
})

export {uploadOnCloudinary}
