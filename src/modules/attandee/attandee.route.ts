import { Router } from "express";
import { attandeeController } from "./attandee.controller";

const router = Router();
router.post("/",attandeeController.postBooking)
router.put("/:id",attandeeController.cencelBooking)

export const attandeeRoute=router;