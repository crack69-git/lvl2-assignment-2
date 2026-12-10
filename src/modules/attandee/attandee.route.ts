import { Router } from "express";
import { attandeeController } from "./attandee.controller";
import { Users } from "../../types/index.type";
import { auth } from "../../middleware/auth";

const router = Router();
router.post("/",auth(Users.organizer,Users.attandee),attandeeController.postBooking)
router.get("/",attandeeController.getBooking)
router.put("/:id",auth(Users.attandee),attandeeController.cencelBooking)

export const attandeeRoute=router;