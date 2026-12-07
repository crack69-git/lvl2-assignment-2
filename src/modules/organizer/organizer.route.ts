import { Router, type NextFunction, type Request, type Response } from "express";
import { organizerController } from "./organizer.controller";
import { auth } from "../../middleware/auth";
import { Users } from "../../types/index.type";


const router = Router();
router.post("/",auth(Users.organizer),organizerController.createEvent)
router.get("/",organizerController.getAllEvent)
router.get("/:id",organizerController.getSingleEvent)
router.put("/:id",auth(Users.organizer),organizerController.updateEvent)
router.delete("/:id",auth(Users.organizer),organizerController.deleteEvent)
export const organizerRoute = router; 