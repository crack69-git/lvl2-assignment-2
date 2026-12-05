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
const getAllEvent = async(req:Request,res:Response)=>{
    try{
        const result = await organizerService.getAllEventFromDB()
        sendResponse(res,{
            statusCode: 200,
            success:true,
            message:"Events fetched successfully",
            data:result.rows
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
const getSingleEvent = async(req:Request,res:Response)=>{
    try{
        const result = await organizerService.getSingleEventFromDB(req.params)
        sendResponse(res,{
            statusCode: 200,
            success:true,
            message:"Events fetched successfully",
            data:result.rows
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

const updateEvent = async(req:Request,res:Response)=>{
    try{
        const result = await organizerService.updateEventIntoDB(req.params,req.body);
        sendResponse(res,{
            statusCode: 200,
            success:true,
            message:"Events updated successfully",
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
const deleteEvent = async(req:Request,res:Response)=>{
    try{
        const result = await organizerService.deleteEventFromDB(req.params,req.body);
        sendResponse(res,{
            statusCode: 200,
            success:true,
            message:"Events Deleted successfully",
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


export const organizerController = {
    createEvent,
    getAllEvent,
    getSingleEvent,
    updateEvent,
    deleteEvent
}