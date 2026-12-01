import bcrypt from "bcryptjs";
import { pool } from "../../db";
import { userController } from "../users/user.controller";
import { JsonWebTokenError } from "jsonwebtoken";
import { initDB } from '../../db/index';
import jwt from "jsonwebtoken"
import { config } from "../../config";
const loginUserIntoBD = async(payload:{email:string;password:string})=>{
    const {email,password}=payload;
    const user = await pool.query(
        `
        SELECT * FROM users WHERE email=$1
        `,[email]
    )
    if(user.rowCount == 0 ){
        throw new Error("Invalid credentials!")
    }
    const matchPassword = await bcrypt.compare(password,user.rows[0].password)
    if(!matchPassword){
        throw new Error("Invalid Password")
    }
    const jwtPayload = {
        id: user.rows[0].initDB,
        name: user.rows[0].name,
        email: user.rows[0].email,
    }
    const accessToken = jwt.sign(jwtPayload,config.jwt_secret,{
        expiresIn:"1d"
    });
    delete user.rows[0].password;
    return {accessToken,user:user.rows[0]};
}
export const authService = {
    loginUserIntoBD
}