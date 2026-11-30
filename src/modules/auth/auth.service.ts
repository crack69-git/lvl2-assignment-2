import bcrypt from "bcryptjs";
import { pool } from "../../db";
import { userController } from "../users/user.controller";

const loginUserIntoBD = async(payload:{email:string;password:string})=>{
    const {email,password}=payload;
    const result = await pool.query(
        `
        SELECT * FROM users WHERE email=$1
        `,[email]
    )
    if(result.rowCount == 0 ){
        throw new Error("Invalid credentials!")
    }
    const matchPassword = await bcrypt.compare(password,result.rows[0].password)
    if(!matchPassword){
        throw new Error("Invalid Password")
    }
}
export const authService = {
    loginUserIntoBD
}