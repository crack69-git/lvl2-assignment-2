import express, { type Application, type Request, type Response } from "express"
import {Pool} from "pg"
const app:Application = express()
const port = 5000
app.use(express.json())
app.use(express.text())
app.use(express.urlencoded({extended:true}))

const pool = new Pool({
    connectionString: "postgresql://neondb_owner:npg_hlVJnWw7Zm5z@ep-young-base-bi38b05r.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
})

const initDB = async()=>{
    try{
        await pool.query(`
            CREATE TABLE users(
                id SERIAL PRIMARY KEY,
                name VARCHAR(255),
                email VARCHAR(255) NOT NULL,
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

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})