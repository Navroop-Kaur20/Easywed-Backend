import express from "express";
import {
  approveService,
  getPendingAdminServices,
  rejectService,
} from "../controllers/dashboardController.js";
import { adminCheck, verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.get("/services/pending", verifyToken, adminCheck, getPendingAdminServices);
router.patch("/services/:serviceId/approve", verifyToken, adminCheck, approveService);
router.patch("/services/:serviceId/reject", verifyToken, adminCheck, rejectService);

export default router;
