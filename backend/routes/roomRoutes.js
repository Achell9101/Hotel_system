import express from "express";
import {
  createRoom,
  getRooms,
  getRoomAvailability,
} from "../controllers/roomController.js";

const router = express.Router();

router.post("/", createRoom);
router.get("/", getRooms);
router.get("/availability", getRoomAvailability);

export default router;
