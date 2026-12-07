import { Pool } from "pg";
import { config } from "../config";

export const pool = new Pool({
    connectionString: config.connection_string
})

export const initDB = async()=>{
    try{
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
                id SERIAL PRIMARY KEY,
                name VARCHAR(255),
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(255) DEFAULT 'attandee',
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            );
            `)
        await pool.query(`
                CREATE TABLE IF NOT EXISTS events(
                    id SERIAL PRIMARY KEY,
                    title VARCHAR(255) NOT NULL,
                    description TEXT NOT NULL,
                    category VARCHAR(255) NOT NULL,
                    date TIMESTAMP,
                    location TEXT NOT NULL,
                    total_seats INT NOT NULL,
                    available_seats INT NOT NULL,
                    price DECIMAL(10,2) NOT NULL,
                    organizer_id INT REFERENCES users(id) ON DELETE CASCADE,
                    created_at TIMESTAMP DEFAULT NOW(),
                    updated_at TIMESTAMP DEFAULT NOW()

                )
            `)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings(
                id SERIAL PRIMARY KEY,
                event_id INT REFERENCES events(id) ON DELETE CASCADE,
                attandee_id INT REFERENCES users(id) ON DELETE CASCADE,
                tickets_booked INT NOT NULL,
                total_price INT NOT NULL,
                status VARCHAR(255) NOT NULL DEFAULT 'confirmed',
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
            
            `)
        console.log("database connected")
    }catch(error){
        console.log(error);
    }
}