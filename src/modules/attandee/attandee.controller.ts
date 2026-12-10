import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { attandeeService } from "./attandee.service";

const postBooking = async(req:Request,res:Response)=>{
    try{
        
        const result= await attandeeService.bookingPostIntoDB(req.body,req.user)
        sendResponse(res,{
            statusCode: 200,
            success:true,
            message:"Bokking successfully",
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
}
const cencelBooking = async(req:Request,res:Response)=>{
    try{
        
        const result= await attandeeService.cencelBookingFromDB(req.params)
        sendResponse(res,{
            statusCode: 200,
            success:true,
            message:"Bokking Cencelled",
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
}

export const attandeeController = {
    postBooking,
    cencelBooking

}