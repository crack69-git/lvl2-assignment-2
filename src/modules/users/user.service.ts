import { pool } from "../../db";
import type { Iuser } from "./user.interface";

const createUserIntoDB = async(payload:Iuser)=>{
    const {name,email,password}=payload;
        const result = await pool.query(
            `
            INSERT INTO users(name,email,password)
            values($1,$2,$3) RETURNING *
            `,[name,email,password]
        )
        return result;
}
export const userService={
    createUserIntoDB
}