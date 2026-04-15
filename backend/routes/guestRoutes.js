import express from "express";
import { createGuest, getGuests } from "../controllers/guestController.js";

const router = express.Router();

router.post("/", createGuest);
router.get("/", getGuests);

export default router;
