import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { authService } from "./auth.service";

const loginUser = async (req:Request,res:Response)=>{
    try{
        const result = await authService.loginUserIntoBD(req.body)
        // sendResponse(res,{
        //     statusCode: 200,
        //     success:true,
        //     message:"User found.loggin in",
        //     data:result.rows[0]
        // })
    }catch(error:any){
        sendResponse(res,{
            statusCode: 404,
            success:false,
            message:error?.message,
            error:error
        })
    }
}
export const authController = {
    loginUser
}