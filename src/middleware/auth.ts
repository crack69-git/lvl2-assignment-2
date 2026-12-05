import {  type NextFunction, type Request, type Response } from "express";

const auth = (req:Request,res:Response,next:NextFunction)=>{
    console.log("this is protected route")
    next()
}