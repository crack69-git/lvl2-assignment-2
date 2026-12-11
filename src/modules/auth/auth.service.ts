import bcrypt from "bcryptjs";
import { pool } from "../../db";
import jwt from "jsonwebtoken"
import { config } from "../../config";
import type { Iuser } from "./auth.interface";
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
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
    }
    const accessToken = jwt.sign(jwtPayload,config.jwt_secret,{
        expiresIn:"1d"
    });
    const refreshToken = jwt.sign(jwtPayload,config.refresh_secret,{
        expiresIn:"10d"
    });
    delete user.rows[0].password;
    return {accessToken,refreshToken,user:user.rows[0]};
}

const SignUpUserIntoBD = async(payload:Iuser)=>{
    console.log(payload)
    const {name,email,password,role}=payload;
    const existingUser = await pool.query(
        `SELECT * FROM users WHERE email = $1`,[email]
    );

    if (existingUser.rowCount) {
        throw {
            statusCode: 409,
            message: "Email already exists",
        };
    }
    const hashPassword = await bcrypt.hash(password,10);

        const result = await pool.query(
            `
            INSERT INTO users(name,email,password,role)
            values($1,$2,$3,COALESCE($4,'attandee')) RETURNING *
            `,[name,email,hashPassword,role]
        )
        
        delete result.rows[0].password;
        return result;
}


export const authService = {
    loginUserIntoBD,SignUpUserIntoBD
}