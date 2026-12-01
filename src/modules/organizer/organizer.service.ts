import { pool } from "../../db";
import type { IEvents } from "./organizer.interface";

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
export const organizerService={
    createEventIntoDB
}