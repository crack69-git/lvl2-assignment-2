import { pool } from "../../db";
import type { EventParams, UpdateEventPayload } from "../../types/index.type";
import type { IEvents, Iid } from "./organizer.interface";

const createEventIntoDB = async(payload:IEvents)=>{
    const {title,description,category,date,location,total_seats,available_seats,price,organizer_id} = payload;
    console.log(title);
    const result = await pool.query(
        `
            INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price,organizer_id)
            values($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
            `,
        [title,description,category,date,location,total_seats,available_seats,price,organizer_id]
    );
    return result;
}
const getAllEventFromDB = async()=>{
    const result = await pool.query(
        `
        SELECT * FROM events;
        `
    )

    return result
}
const getSingleEventFromDB = async(params:any)=>{
    const {id}=params;

    const result = await pool.query(
        `
        SELECT * FROM events
        WHERE id=$1
        `,[id]
    )
    return result
}

const updateEventIntoDB = async(params:EventParams,payload:UpdateEventPayload)=>{
    const {id} = await params;
    const {title,description,category,date,location,total_seats,available_seats,price}=payload;
    const result = await pool.query(
        `
        UPDATE events
        SET 
        title = COALESCE($1,title),
        description = COALESCE($2,description),
        category = COALESCE($3,category),
        date = COALESCE($4,date),
        location = COALESCE($5,location),
        total_seats= COALESCE($6,total_seats),
        available_seats = COALESCE($7,available_seats),
        price = COALESCE($8,price),
        updated_at = CURRENT_TIMESTAMP
        WHERE id=$9 RETURNING *
        `,[title??null,description??null,category??null,date??null,location??null,total_seats??null,available_seats??null,price ??null,id]
    )
    return result;
}
const deleteEventFromDB = async(params:Iid)=>{
    const {id} = await params;
    const check = await pool.query(`
        SELECT 1 FROM bookings
         WHERE event_id = $1 AND status = $2
         LIMIT 1
        `,[id, "confirmed"])
    if (check.rows.length > 0) {
        throw {
            statusCode: 409,
            message: "Cannot delete an event with confirmed bookings",
        };
    }
    const result = await pool.query(
        `
        DELETE FROM events
        WHERE id=$1 RETURNING *
        `,[id]
    )
    if (result.rows.length === 0) {
        throw { statusCode: 404, message: "Event not found" };
    }
    
    return result;
}
export const organizerService={
    createEventIntoDB,
    getAllEventFromDB,
    getSingleEventFromDB,
    updateEventIntoDB,
    deleteEventFromDB
}