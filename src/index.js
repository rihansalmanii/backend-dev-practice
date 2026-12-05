import dotenv from 'dotenv'

import connectDB from '../src/db/db.js'
import app from './app.js'

dotenv.config({
    path: './env'
})

connectDB()

app.listen(3000, () => {
    console.log("app is listening on port 3000")
})
















/*
import mongoose from 'mongoose'
import express from 'express'

const app = express()

const string = 

( async () => {
    console.log(process.env.MONGO_URI)
    try {
        const connectionInstance = await mongoose.connect('mongodb+srv://admin:atlaspassword@clusterdemo.6g7se4h.mongodb.net')
        app.on('error', () => {
            console.log("there is problem while connecting with DB")
            throw error
        })

        console.log(connectionInstance.connection)

        app.listen(3000, () => {
            console.log("app is listening on port 3000")
        })
    } catch(err) {
        console.log(err)
    }
})()
    */
