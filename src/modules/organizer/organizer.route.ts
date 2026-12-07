import { Router, type NextFunction, type Request, type Response } from "express";
import { organizerController } from "./organizer.controller";
import { auth } from "../../middleware/auth";


const router = Router();
router.post("/",organizerController.createEvent)
router.get("/",auth("organizer","attandee"),organizerController.getAllEvent)
router.get("/:id",organizerController.getSingleEvent)
router.put("/:id",organizerController.updateEvent)
router.delete("/:id",organizerController.deleteEvent)
export const organizerRoute = router; 