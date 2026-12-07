import { pool } from "../../db";

const bookingPostIntoDB = async(payload:any)=>{

    const {event_id,attandee_id,tickets_booked,total_price,status} = payload;
    const eventResult = await pool.query(`
            SELECT organizer_id FROM events
        WHERE id=$1
        
        `,[event_id])
    
    if (eventResult.rows[0].organizer_id === attandee_id) {
        throw new Error("Cannot book your own event");
    }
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