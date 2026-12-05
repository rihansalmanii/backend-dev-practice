import mongoose from 'mongoose'


export const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(process.env.MONGO_URI)
        

    } catch(error) {
        console.log("db connection failed:", error)
    }
}

export default connectDB