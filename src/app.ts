import express, { type Application, type Request, type Response } from "express"

import { config } from "./config";
import { userRoute } from "./modules/users/user.route";
import { authRoute } from "./modules/auth/auth.route";
import fs from "fs"
import { logger } from "./middleware/logger";
import {  organizerRoute } from "./modules/organizer/organizer.route";
import { attandeeRoute } from "./modules/attandee/attandee.route";
const app:Application = express()
const port = config.port
app.use(express.json())
app.use(express.text())
app.use(express.urlencoded({extended:true}))
app.use(logger);

// main
app.use("/api/v1/users",userRoute)
app.use("/api/v1/auth",authRoute);


// organizer
app.use("/api/v1/event",organizerRoute);
// attandee
app.use("/api/v1/booking",attandeeRoute)

app.get('/', (req:Request, res:Response) => {
  res.send('Welcome to EventHive')
})



export default app;