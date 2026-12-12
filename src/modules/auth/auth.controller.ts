import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { authService } from "./auth.service";
import { userService } from "../users/user.service";

const loginUser = async (req:Request,res:Response)=>{
    try{
        const result = await authService.loginUserIntoBD(req.body)
        const {refreshToken} = result
        res.cookie("refreshToken",refreshToken,{
            secure: false, //true->production
            httpOnly:true,
            sameSite:"lax",
            path:"/",
            domain:"localhost" //example.com ->production
        })
        sendResponse(res,{
            statusCode: 200,
            success:true,
            message:"Login successful",
            data:result
        })
    }catch(error:any){
        sendResponse(res,{
            statusCode: error.statusCode || 500,
            success:false,
            message:error?.message,
            error:error
        })
    }
}
const SignUpUser = async (req:Request,res:Response)=>{
    try{
        const result = await authService.SignUpUserIntoBD(req.body)
        sendResponse(res,{
            statusCode: 201,
            success:true,
            message:"User registered successfully",
            data:result.rows[0]
        })
    }catch(error:any){
        sendResponse(res,{
            statusCode: error.statusCode || 500,
            success:false,
            message:error?.message,
            error:error
        })
    }
}
export const authController = {
    loginUser,
    SignUpUser
}