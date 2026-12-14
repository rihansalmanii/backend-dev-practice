import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import userRouter from "./routes/user.routes.js"

const app = express()


app.use(cors({
    credentials: true
}))

app.use(express.json())
app.use(cookieParser())
app.use(express.urlencoded())

app.use("/api/users", userRouter)

export default app
