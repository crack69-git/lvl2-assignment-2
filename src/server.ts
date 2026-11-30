import express, { type Application, type Request, type Response } from "express"
import {Pool} from "pg"
import { sendResponse } from "./utils/sendResponse";
const app:Application = express()
const port = 5000
app.use(express.json())
app.use(express.text())
app.use(express.urlencoded({extended:true}))

const pool = new Pool({
    connectionString: "postgresql://neondb_owner:npg_hlVJnWw7Zm5z@ep-young-base-bi38b05r.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=false&channel_binding=require"
})

const initDB = async()=>{
    try{
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
                id SERIAL PRIMARY KEY,
                name VARCHAR(255),
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            );
            `)
        console.log("database connected")
    }catch(error){
        console.log(error);
    }
}
initDB();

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

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})