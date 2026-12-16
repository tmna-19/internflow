
import { Router } from "express";

import { getActivities } from "../controllers/activity.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);

router.get("/", getActivities);

export default router;
