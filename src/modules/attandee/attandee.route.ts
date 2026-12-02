import { Router } from "express";
import { attandeeController } from "./attandee.controller";

const router = Router();
router.post("/",attandeeController.postBooking)

export const attandeeRoute=router;