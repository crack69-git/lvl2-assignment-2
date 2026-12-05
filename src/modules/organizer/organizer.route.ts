import { Router, type NextFunction, type Request, type Response } from "express";
import { organizerController } from "./organizer.controller";


const router = Router();
router.post("/",organizerController.createEvent)
router.get("/",organizerController.getAllEvent)
router.get("/:id",organizerController.getSingleEvent)
router.put("/:id",organizerController.updateEvent)
router.delete("/:id",organizerController.deleteEvent)
export const organizerRoute = router;