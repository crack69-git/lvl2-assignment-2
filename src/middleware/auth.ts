import {  type NextFunction, type Request, type Response } from "express";
import { sendResponse } from "../utils/sendResponse";
import jwt, { type JwtPayload } from "jsonwebtoken"
import { config } from "../config";
import { pool } from "../db";
export const auth = (...roles:any)=>{
    return async(req:Request,res:Response,next:NextFunction)=>{
    console.log(roles);
    console.log("this is protected route")
    // console.log(req.headers.authorization);
    const token = req.headers.authorization;
    if(!token){
        sendResponse(res,{
            statusCode: 401,
            success:false,
            message:"unauthorized access",
        })
    }
    const decode = jwt.verify(token as string,config.jwt_secret as string) as JwtPayload;
    const user = await pool.query(`
        SELECT * FROM users WHERE email=$1
        `,[decode.email])
    // console.log(user.rows[0]);
    if(user.rowCount === 0 ){
    sendResponse(res,{
            statusCode: 404,
            success:false,
            message:"uSER NOT FOUND",
        })
    }
    req.user = decode;
    // console.log("req user",req);
    next()
}
}