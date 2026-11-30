import express, { type Application, type Request, type Response } from "express"
import { sendResponse } from "./utils/sendResponse";
import { config } from "./config";
import { pool } from "./db";
import { userRoute } from "./modules/users/user.route";
const app:Application = express()
const port = config.port
app.use(express.json())
app.use(express.text())
app.use(express.urlencoded({extended:true}))

app.use("/api/v1/users",userRoute)


app.get('/', (req:Request, res:Response) => {
  res.send('Welcome to EventHive')
})



export default app;