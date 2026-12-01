import { Router } from "express";
import { organizerController } from "./organizer.controller";

const router = Router();
router.post("/",organizerController.createEvent)
router.get("/",organizerController.getAllEvent)
router.put("/:id",organizerController.updateEvent)
export const OrganizerRoute = router;