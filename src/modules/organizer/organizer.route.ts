import { Router } from "express";
import { organizerController } from "./organizer.controller";

const router = Router();
router.post("/",organizerController.createEvent)
export const OrganizerRoute = router;