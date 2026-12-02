import type { Request, Response } from "express";
import { pool } from "../../db";

const bookingPostIntoDB = async(payload:any)=>{

    const {event_id,attandee_id,tickets_booked,total_price,status} = payload;
    const result = await pool.query(
        `
        INSERT INTO bookings(event_id,attandee_id,tickets_booked,total_price,status)
        VALUES ($1,$2,$3,$4,$5)
        `,[event_id,attandee_id,tickets_booked,total_price,status]
    )
    return result;
}
const cencelBookingFromDB = async(params:any)=>{
    const {id} = params;
    const log = "cancelled"
    const result = await pool.query(`
        UPDATE bookings
        SET status=$1
        WHERE id=$2
        `,[log,id])
    return result;
}
export const attandeeService = {
    bookingPostIntoDB,
    cencelBookingFromDB
}