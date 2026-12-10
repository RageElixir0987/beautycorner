import express from "express";
import { isAdmin, isAuthenticated } from "../middleware/isAuthenicated.js";
import { singleUpload } from "../middleware/multer.js";
import {
  createDeal,
  deleteDeal,
  getDeals,
  toggleDealStatus,
} from "../controllers/dealController.js";

const router = express.Router();

router.get("/", getDeals);
router.post("/create", isAuthenticated, isAdmin, singleUpload, createDeal);
router.put("/:id/toggle", isAuthenticated, isAdmin, toggleDealStatus);
router.delete("/:id", isAuthenticated, isAdmin, deleteDeal);

export default router;