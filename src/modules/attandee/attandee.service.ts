import { pool } from "../../db";
import type { EventParams } from "../../types/index.type";

const bookingPostIntoDB = async(payload:any,user:any)=>{

    

    const {event_id,tickets_booked} = payload;
    console.log(user.name,user.id);
    
    const availableSeat = await pool.query(
        `
        SELECT available_seats,price,organizer_id FROM events
        WHERE id=$1
        `,[event_id]
    )
    
    if(availableSeat.rows[0].organizer_id===user.id&&user.role==="organizer"){
        throw {
            statusCode: 403,
            message: "Cannot book own event",
        };
    }
    if(availableSeat.rows[0].available_seats < tickets_booked){
        throw {
            statusCode: 400,
            message: "Insufficient available seats for this event",
        };
    }
    const remaining_seats = availableSeat.rows[0].available_seats - tickets_booked
    const total_price = tickets_booked*availableSeat.rows[0].price
    // console.log(remaining_seats,total_price)
    const eventUpdate = await pool.query(
        `
        UPDATE events
        SET available_seats = $1
        WHERE id = $2
        `,[remaining_seats,event_id]
    )
    
    const attandee_id = user.id
    const status = "confirmed"
    const result = await pool.query(
        `
        INSERT INTO bookings(event_id,attandee_id,tickets_booked,total_price,status)
        VALUES ($1,$2,$3,$4,$5) RETURNING *
        `,[event_id,attandee_id,tickets_booked,total_price,status]
    )
    return result;
}
const getBookingFromDB = async()=>{
    const result = await pool.query(`
        SELECT
            b.id,
            e.id AS event_id,
            e.title AS event_title,
            e.date AS event_date,
            e.location AS event_location,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at
        FROM bookings b
        JOIN events e ON e.id = b.event_id
        ORDER BY price b.created_at DESC;
    `);

    const data = result.rows.map((booking) => ({
        id: booking.id,
        event: {
            id: booking.event_id,
            title: booking.event_title,
            date: booking.event_date,
            location: booking.event_location,
        },
        tickets_booked: booking.tickets_booked,
        total_price: booking.total_price,
        status: booking.status,
        created_at: booking.created_at,
    }));

    return { data };
}
const cencelBookingFromDB = async(params:any,user:any)=>{
    const {id} = params;
    const findsBokking = await pool.query(`
        SELECT * FROM bookings
        WHERE id = $1

        `,[id])
    console.log(findsBokking.rowCount)
    if(!findsBokking.rowCount){
        throw {
            statusCode: 404,
            message: "404 Not Found",
        };
    }
    if(findsBokking.rows[0].attandee_id !== user.id){
        throw {
            statusCode: 403,
            message: "403 Forbidden",
        };
    }
    if(findsBokking.rows[0].status ==="cancelled"){
        throw {
            statusCode: 409,
            message: "409 Conflict",
        };
    }

    const log = "cancelled"
    const result = await pool.query(`
        UPDATE bookings
        SET status=$1,updated_at=CURRENT_TIMESTAMP
        WHERE id=$2
        `,[log,id])
        console.log(result)
    if(result.rows[0].status==="cancelled"){
        const reupdate = await pool.query(
        `
        UPDATE events
        SET available_seats = $1
        WHERE id = $2
        `,[findsBokking.rows[0].tickets_booked,id]
    )
    }
    return result;
}
export const attandeeService = {
    bookingPostIntoDB,
    getBookingFromDB,
    cencelBookingFromDB
}