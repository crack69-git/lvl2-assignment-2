import type { Request, Response } from "express";
import { sendResponse } from "../../utils/sendResponse";
import { organizerService } from "./organizer.service";

const createEvent = async(req:Request,res:Response)=>{
    try{
        const result  = await organizerService.createEventIntoDB(req.body) 
        sendResponse(res,{
            statusCode: 200,
            success:true,
            message:"Event Created Successfully",
            data:result.rows[0]
        })
    }catch(error:any){
        sendResponse(res,{
            statusCode: 404,
            success:false,
            message:error?.message,
            error:error
        })
    }
}
export const organizerController = {
    createEvent
}