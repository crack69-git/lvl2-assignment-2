
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// src/config/index.ts
import dotenv from "dotenv";
import path from "path";
var config;
var init_config = __esm({
  "src/config/index.ts"() {
    "use strict";
    dotenv.config({
      path: path.join(process.cwd(), ".env")
    });
    config = {
      port: process.env.PORT,
      connection_string: process.env.DATABASE_URL,
      jwt_secret: process.env.JWT_SECRET,
      refresh_secret: process.env.JWT_REFRESH_SECRET
    };
  }
});

// src/utils/sendResponse.ts
var sendResponse;
var init_sendResponse = __esm({
  "src/utils/sendResponse.ts"() {
    "use strict";
    sendResponse = (res, data) => {
      res.status(data.statusCode).json({
        success: data.success,
        message: data.message,
        data: data.data,
        error: data.error
      });
    };
  }
});

// src/db/index.ts
import { Pool } from "pg";
var pool, initDB;
var init_db = __esm({
  "src/db/index.ts"() {
    "use strict";
    init_config();
    pool = new Pool({
      connectionString: config.connection_string
    });
    initDB = async () => {
      try {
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
            `);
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
            `);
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
            
            `);
        console.log("database connected");
      } catch (error) {
        console.log(error);
      }
    };
  }
});

// src/modules/users/user.service.ts
import bcrypt from "bcryptjs";
var createUserIntoDB, userService;
var init_user_service = __esm({
  "src/modules/users/user.service.ts"() {
    "use strict";
    init_db();
    createUserIntoDB = async (payload) => {
      const { name, email, password } = payload;
      const hashPassword = await bcrypt.hash(password, 10);
      const result = await pool.query(
        `
            INSERT INTO users(name,email,password)
            values($1,$2,$3) RETURNING *
            `,
        [name, email, hashPassword]
      );
      delete result.rows[0].password;
      return result;
    };
    userService = {
      createUserIntoDB
    };
  }
});

// src/modules/users/user.controller.ts
var createUser, userController;
var init_user_controller = __esm({
  "src/modules/users/user.controller.ts"() {
    "use strict";
    init_sendResponse();
    init_user_service();
    createUser = async (req, res) => {
      try {
        const result = await userService.createUserIntoDB(req.body);
        sendResponse(res, {
          statusCode: 201,
          success: true,
          message: "User Created Successfully",
          data: result.rows[0]
        });
      } catch (error) {
        sendResponse(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    userController = {
      createUser
    };
  }
});

// src/modules/users/user.route.ts
import { Router } from "express";
var router, userRoute;
var init_user_route = __esm({
  "src/modules/users/user.route.ts"() {
    "use strict";
    init_user_controller();
    router = Router();
    router.post("/", userController.createUser);
    userRoute = router;
  }
});

// src/modules/auth/auth.service.ts
import bcrypt2 from "bcryptjs";
import jwt from "jsonwebtoken";
var loginUserIntoBD, SignUpUserIntoBD, authService;
var init_auth_service = __esm({
  "src/modules/auth/auth.service.ts"() {
    "use strict";
    init_db();
    init_config();
    loginUserIntoBD = async (payload) => {
      const { email, password } = payload;
      const user = await pool.query(
        `
        SELECT * FROM users WHERE email=$1
        `,
        [email]
      );
      if (user.rowCount == 0) {
        throw new Error("Invalid credentials!");
      }
      const matchPassword = await bcrypt2.compare(password, user.rows[0].password);
      if (!matchPassword) {
        throw new Error("Invalid Password");
      }
      const jwtPayload = {
        id: user.rows[0].id,
        name: user.rows[0].name,
        email: user.rows[0].email,
        role: user.rows[0].role
      };
      const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
        expiresIn: "1d"
      });
      const refreshToken = jwt.sign(jwtPayload, config.refresh_secret, {
        expiresIn: "10d"
      });
      delete user.rows[0].password;
      return { accessToken, refreshToken, user: user.rows[0] };
    };
    SignUpUserIntoBD = async (payload) => {
      console.log(payload);
      const { name, email, password, role } = payload;
      const existingUser = await pool.query(
        `SELECT * FROM users WHERE email = $1`,
        [email]
      );
      if (existingUser.rowCount) {
        throw {
          statusCode: 409,
          message: "Email already exists"
        };
      }
      const hashPassword = await bcrypt2.hash(password, 10);
      const result = await pool.query(
        `
            INSERT INTO users(name,email,password,role)
            values($1,$2,$3,COALESCE($4,'attandee')) RETURNING *
            `,
        [name, email, hashPassword, role]
      );
      delete result.rows[0].password;
      return result;
    };
    authService = {
      loginUserIntoBD,
      SignUpUserIntoBD
    };
  }
});

// src/modules/auth/auth.controller.ts
var loginUser, SignUpUser, authController;
var init_auth_controller = __esm({
  "src/modules/auth/auth.controller.ts"() {
    "use strict";
    init_sendResponse();
    init_auth_service();
    init_user_service();
    loginUser = async (req, res) => {
      try {
        const result = await authService.loginUserIntoBD(req.body);
        const { refreshToken } = result;
        res.cookie("refreshToken", refreshToken, {
          secure: false,
          //true->production
          httpOnly: true,
          sameSite: "lax",
          path: "/",
          domain: "localhost"
          //example.com ->production
        });
        sendResponse(res, {
          statusCode: 200,
          success: true,
          message: "Login successful",
          data: result
        });
      } catch (error) {
        sendResponse(res, {
          statusCode: error.statusCode || 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    SignUpUser = async (req, res) => {
      try {
        const result = await authService.SignUpUserIntoBD(req.body);
        sendResponse(res, {
          statusCode: 201,
          success: true,
          message: "User registered successfully",
          data: result.rows[0]
        });
      } catch (error) {
        sendResponse(res, {
          statusCode: error.statusCode || 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    authController = {
      loginUser,
      SignUpUser
    };
  }
});

// src/modules/auth/auth.route.ts
import { Router as Router2 } from "express";
var router2, authRoute;
var init_auth_route = __esm({
  "src/modules/auth/auth.route.ts"() {
    "use strict";
    init_auth_controller();
    router2 = Router2();
    router2.post("/login", authController.loginUser);
    router2.post("/signup", authController.SignUpUser);
    authRoute = router2;
  }
});

// src/middleware/logger.ts
import fs from "fs";
var logger;
var init_logger = __esm({
  "src/middleware/logger.ts"() {
    "use strict";
    logger = async (req, res, next) => {
      const log = `
Method:${req.method}| URL: ${req.url} | Time: ${Date.now()}`;
      fs.appendFile("logger.txt", log, (err) => {
      });
      next();
    };
  }
});

// src/modules/organizer/organizer.service.ts
var createEventIntoDB, getAllEventFromDB, getSingleEventFromDB, updateEventIntoDB, deleteEventFromDB, organizerService;
var init_organizer_service = __esm({
  "src/modules/organizer/organizer.service.ts"() {
    "use strict";
    init_db();
    createEventIntoDB = async (payload) => {
      const { title, description, category, date, location, total_seats, available_seats, price, organizer_id } = payload;
      console.log(title);
      const result = await pool.query(
        `
            INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price,organizer_id)
            values($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
            `,
        [title, description, category, date, location, total_seats, available_seats, price, organizer_id]
      );
      return result;
    };
    getAllEventFromDB = async () => {
      const result = await pool.query(
        `
        SELECT * FROM events
        ORDER BY created_at DESC
        `
      );
      return result;
    };
    getSingleEventFromDB = async (params) => {
      const { id } = params;
      const result = await pool.query(
        `
        SELECT e.*,
               json_build_object(
                   'id', u.id,
                   'name', u.name,
                   'email', u.email
               ) AS organizer
        FROM events e
        LEFT JOIN users u ON u.id = e.organizer_id
        WHERE e.id=$1
        `,
        [id]
      );
      return result;
    };
    updateEventIntoDB = async (params, payload) => {
      const { id } = await params;
      const check = await pool.query(
        `
        SELECT * FROM events
        WHERE id=$1
        `,
        [id]
      );
      if (!check.rowCount) {
        throw {
          statusCode: 404,
          message: "Event Not Found"
        };
      }
      const { title, description, category, date, location, total_seats, available_seats, price } = payload;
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
        `,
        [title ?? null, description ?? null, category ?? null, date ?? null, location ?? null, total_seats ?? null, available_seats ?? null, price ?? null, id]
      );
      return result;
    };
    deleteEventFromDB = async (params, user) => {
      const { id } = await params;
      const userCheck = await pool.query(
        `
  SELECT * FROM events
  WHERE id = $1
  `,
        [id]
      );
      console.log(userCheck);
      if (userCheck.rows[0].organizer_id !== user.id) {
        throw {
          statusCode: 400,
          message: "Validation failure"
        };
      }
      const check = await pool.query(`
        SELECT 1 FROM bookings
         WHERE event_id = $1 AND status = $2
         LIMIT 1
        `, [id, "confirmed"]);
      if (check.rows.length > 0) {
        throw {
          statusCode: 409,
          message: "Cannot delete an event with confirmed bookings"
        };
      }
      const result = await pool.query(
        `
        DELETE FROM events
        WHERE id=$1 RETURNING *
        `,
        [id]
      );
      if (result.rows.length === 0) {
        throw { statusCode: 404, message: "Event not found" };
      }
      return result;
    };
    organizerService = {
      createEventIntoDB,
      getAllEventFromDB,
      getSingleEventFromDB,
      updateEventIntoDB,
      deleteEventFromDB
    };
  }
});

// src/modules/organizer/organizer.controller.ts
var createEvent, getAllEvent, getSingleEvent, updateEvent, deleteEvent, organizerController;
var init_organizer_controller = __esm({
  "src/modules/organizer/organizer.controller.ts"() {
    "use strict";
    init_sendResponse();
    init_organizer_service();
    createEvent = async (req, res) => {
      try {
        const result = await organizerService.createEventIntoDB(req.body);
        sendResponse(res, {
          statusCode: 200,
          success: true,
          message: "Event Created Successfully",
          data: result.rows[0]
        });
      } catch (error) {
        sendResponse(res, {
          statusCode: 404,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    getAllEvent = async (req, res) => {
      try {
        const result = await organizerService.getAllEventFromDB();
        sendResponse(res, {
          statusCode: 200,
          success: true,
          message: "Events retrieved successfully",
          data: result.rows
        });
      } catch (error) {
        sendResponse(res, {
          statusCode: error.statusCode | 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    getSingleEvent = async (req, res) => {
      try {
        const result = await organizerService.getSingleEventFromDB(req.params);
        sendResponse(res, {
          statusCode: 200,
          success: true,
          message: "Event retrieved successfully",
          data: result.rows
        });
      } catch (error) {
        sendResponse(res, {
          statusCode: error.statusCode | 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    updateEvent = async (req, res) => {
      try {
        const result = await organizerService.updateEventIntoDB(req.params, req.body);
        sendResponse(res, {
          statusCode: 200,
          success: true,
          message: "Events updated successfully",
          data: result.rows[0]
        });
      } catch (error) {
        sendResponse(res, {
          statusCode: error.statusCode | 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    deleteEvent = async (req, res) => {
      try {
        const result = await organizerService.deleteEventFromDB(req.params, req.user);
        sendResponse(res, {
          statusCode: 200,
          success: true,
          message: "Event deleted successfully",
          data: result.rows[0]
        });
      } catch (error) {
        sendResponse(res, {
          statusCode: error.statusCode | 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    organizerController = {
      createEvent,
      getAllEvent,
      getSingleEvent,
      updateEvent,
      deleteEvent
    };
  }
});

// src/middleware/auth.ts
import "express";
import jwt2 from "jsonwebtoken";
var auth;
var init_auth = __esm({
  "src/middleware/auth.ts"() {
    "use strict";
    init_sendResponse();
    init_config();
    init_db();
    auth = (...roles) => {
      return async (req, res, next) => {
        console.log(roles);
        console.log("this is protected route");
        const token = req.headers.authorization;
        if (!token) {
          sendResponse(res, {
            statusCode: 401,
            success: false,
            message: "unauthorized access"
          });
        }
        const decode = jwt2.verify(token, config.jwt_secret);
        const user = await pool.query(`
        SELECT * FROM users WHERE email=$1
        `, [decode.email]);
        if (user.rowCount === 0) {
          sendResponse(res, {
            statusCode: 404,
            success: false,
            message: "uSER NOT FOUND"
          });
        }
        if (roles.length && !roles.includes(user.rows[0].role)) {
          sendResponse(res, {
            statusCode: 401,
            success: false,
            message: "unauthorized access"
          });
        }
        req.user = decode;
        next();
      };
    };
  }
});

// src/types/index.type.ts
var Users;
var init_index_type = __esm({
  "src/types/index.type.ts"() {
    "use strict";
    Users = {
      attandee: "attandee",
      organizer: "organizer"
    };
  }
});

// src/modules/organizer/organizer.route.ts
import { Router as Router3 } from "express";
var router3, organizerRoute;
var init_organizer_route = __esm({
  "src/modules/organizer/organizer.route.ts"() {
    "use strict";
    init_organizer_controller();
    init_auth();
    init_index_type();
    router3 = Router3();
    router3.post("/", auth(Users.organizer), organizerController.createEvent);
    router3.get("/", organizerController.getAllEvent);
    router3.get("/:id", organizerController.getSingleEvent);
    router3.put("/:id", auth(Users.organizer), organizerController.updateEvent);
    router3.delete("/:id", auth(Users.organizer), organizerController.deleteEvent);
    organizerRoute = router3;
  }
});

// src/modules/attandee/attandee.service.ts
var bookingPostIntoDB, getBookingFromDB, cencelBookingFromDB, attandeeService;
var init_attandee_service = __esm({
  "src/modules/attandee/attandee.service.ts"() {
    "use strict";
    init_db();
    bookingPostIntoDB = async (payload, user) => {
      const { event_id, tickets_booked } = payload;
      console.log(user.name, user.id);
      const availableSeat = await pool.query(
        `
        SELECT available_seats,price,organizer_id FROM events
        WHERE id=$1
        `,
        [event_id]
      );
      if (availableSeat.rows[0].organizer_id === user.id && user.role === "organizer") {
        throw {
          statusCode: 403,
          message: "Cannot book own event"
        };
      }
      if (availableSeat.rows[0].available_seats < tickets_booked) {
        throw {
          statusCode: 400,
          message: "Insufficient available seats for this event"
        };
      }
      const remaining_seats = availableSeat.rows[0].available_seats - tickets_booked;
      const total_price = tickets_booked * availableSeat.rows[0].price;
      const eventUpdate = await pool.query(
        `
        UPDATE events
        SET available_seats = $1
        WHERE id = $2
        `,
        [remaining_seats, event_id]
      );
      const attandee_id = user.id;
      const status = "confirmed";
      const result = await pool.query(
        `
        INSERT INTO bookings(event_id,attandee_id,tickets_booked,total_price,status)
        VALUES ($1,$2,$3,$4,$5) RETURNING *
        `,
        [event_id, attandee_id, tickets_booked, total_price, status]
      );
      return result;
    };
    getBookingFromDB = async () => {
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
          location: booking.event_location
        },
        tickets_booked: booking.tickets_booked,
        total_price: booking.total_price,
        status: booking.status,
        created_at: booking.created_at
      }));
      return { data };
    };
    cencelBookingFromDB = async (params, user) => {
      const { id } = params;
      const findsBokking = await pool.query(`
        SELECT * FROM bookings
        WHERE id = $1

        `, [id]);
      console.log(findsBokking.rowCount);
      if (!findsBokking.rowCount) {
        throw {
          statusCode: 404,
          message: "404 Not Found"
        };
      }
      if (findsBokking.rows[0].attandee_id !== user.id) {
        throw {
          statusCode: 403,
          message: "403 Forbidden"
        };
      }
      if (findsBokking.rows[0].status === "cancelled") {
        throw {
          statusCode: 409,
          message: "409 Conflict"
        };
      }
      const log = "cancelled";
      const result = await pool.query(`
        UPDATE bookings
        SET status=$1,updated_at=CURRENT_TIMESTAMP
        WHERE id=$2
        `, [log, id]);
      console.log(result);
      if (result.rows[0].status === "cancelled") {
        const reupdate = await pool.query(
          `
        UPDATE events
        SET available_seats = $1
        WHERE id = $2
        `,
          [findsBokking.rows[0].tickets_booked, id]
        );
      }
      return result;
    };
    attandeeService = {
      bookingPostIntoDB,
      getBookingFromDB,
      cencelBookingFromDB
    };
  }
});

// src/modules/attandee/attandee.controller.ts
var postBooking, getBooking, cencelBooking, attandeeController;
var init_attandee_controller = __esm({
  "src/modules/attandee/attandee.controller.ts"() {
    "use strict";
    init_sendResponse();
    init_attandee_service();
    init_db();
    postBooking = async (req, res) => {
      try {
        const result = await attandeeService.bookingPostIntoDB(req.body, req.user);
        sendResponse(res, {
          statusCode: 200,
          success: true,
          message: "BTickets booked successfully",
          data: result.rows[0]
        });
      } catch (error) {
        sendResponse(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    getBooking = async (req, res) => {
      try {
        const result = await attandeeService.getBookingFromDB();
        sendResponse(res, {
          statusCode: 200,
          success: true,
          message: "Bookings retrieved successfully",
          data: result
        });
      } catch (error) {
        sendResponse(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    cencelBooking = async (req, res) => {
      try {
        const result = await attandeeService.cencelBookingFromDB(req.params, req.user);
        sendResponse(res, {
          statusCode: 200,
          success: true,
          message: "Booking cancelled successfully",
          data: result.rows[0]
        });
      } catch (error) {
        sendResponse(res, {
          statusCode: 500,
          success: false,
          message: error?.message,
          error
        });
      }
    };
    attandeeController = {
      postBooking,
      getBooking,
      cencelBooking
    };
  }
});

// src/modules/attandee/attandee.route.ts
import { Router as Router4 } from "express";
var router4, attandeeRoute;
var init_attandee_route = __esm({
  "src/modules/attandee/attandee.route.ts"() {
    "use strict";
    init_attandee_controller();
    init_index_type();
    init_auth();
    router4 = Router4();
    router4.post("/", auth(Users.organizer, Users.attandee), attandeeController.postBooking);
    router4.get("/", attandeeController.getBooking);
    router4.put("/:id", auth(Users.attandee), attandeeController.cencelBooking);
    attandeeRoute = router4;
  }
});

// src/middleware/globalErrorHandler.ts
var globalErrorHandler;
var init_globalErrorHandler = __esm({
  "src/middleware/globalErrorHandler.ts"() {
    "use strict";
    globalErrorHandler = (err, req, res, next) => {
      res.status(500).json({
        success: false,
        message: err.message || "Internal Server error"
      });
    };
  }
});

// src/app.ts
import express from "express";
import cors from "cors";
var app, corsOption, port, app_default;
var init_app = __esm({
  "src/app.ts"() {
    "use strict";
    init_config();
    init_user_route();
    init_auth_route();
    init_logger();
    init_organizer_route();
    init_attandee_route();
    init_globalErrorHandler();
    app = express();
    corsOption = {
      origin: ["http://localhost:3000"],
      optionsSuccessStatus: 200
    };
    app.use(cors(corsOption));
    port = config.port;
    app.use(express.json());
    app.use(express.text());
    app.use(express.urlencoded({ extended: true }));
    app.use(logger);
    app.use("/api/v1/users", userRoute);
    app.use("/api/v1/auth", authRoute);
    app.use("/api/v1/event", organizerRoute);
    app.use("/api/v1/booking", attandeeRoute);
    app.get("/", (req, res) => {
      res.send("Welcome to EventHive");
    });
    app.use(globalErrorHandler);
    app_default = app;
  }
});

// src/server.ts
var require_server = __commonJS({
  "src/server.ts"() {
    init_app();
    init_config();
    init_db();
    var main = async () => {
      initDB();
      app_default.listen(config.port, () => {
        console.log(`Example app listening on port ${config.port}`);
      });
    };
    main();
  }
});
export default require_server();
//# sourceMappingURL=server.mjs.map