import express, { type Application, type Request, type Response } from "express"

import { config } from "./config";
import { userRoute } from "./modules/users/user.route";
import { authRoute } from "./modules/auth/auth.route";
import fs from "fs"
import { logger } from "./middleware/logger";
import { OrganizerRoute } from "./modules/organizer/organizer.route";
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
app.use("/api/v1/event",OrganizerRoute);

app.get('/', (req:Request, res:Response) => {
  res.send('Welcome to EventHive')
})



export default app;