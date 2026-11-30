import express, { type Application, type Request, type Response } from "express"
import { sendResponse } from "./utils/sendResponse";
import { config } from "./config";
import { pool } from "./db";
const app:Application = express()
const port = config.port
app.use(express.json())
app.use(express.text())
app.use(express.urlencoded({extended:true}))




app.get('/', (req:Request, res:Response) => {
  res.send('Welcome to EventHive')
})

app.post("/api/v1/users",async(req:Request, res:Response)=>{
    try{
        const {name,email,password}=req.body;
        const result = await pool.query(
            `
            INSERT INTO users(name,email,password)
            values($1,$2,$3) RETURNING *
            `,[name,email,password]
        )
        sendResponse(res,{
            statusCode: 201,
            success:true,
            message:"User Created Successfully",
            data:result.rows[0]
        })
    }catch(error:any){
        sendResponse(res,{
            statusCode: 500,
            success:false,
            message:error?.message,
            error:error
        })
    }
})

export default app;