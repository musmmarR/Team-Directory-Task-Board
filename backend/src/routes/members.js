
import express from "express";
import { createMemberRules, updateMemberRules, handleValidationErrors } from "../validators/members.js";
import {
  listMembers,
  getMember,
  createNewMember,
  updateMemberFull,
  updateMemberPartial,
  deleteMemberById,
} from "../controllers/members.js";

const router = express.Router();

// ─── GET /api/members 
router.get("/", listMembers);

// ─── GET /api/members/:id 
router.get("/:id", getMember);

// ─── POST /api/members 
router.post(
  "/",
  createMemberRules,
  handleValidationErrors,
  createNewMember
);

// ─── PUT /api/members/:id 
router.put(
  "/:id",
  updateMemberRules,
  handleValidationErrors,
  updateMemberFull
);

// ─── PATCH /api/members/:id (alias to PUT for partial updates)
router.patch(
  "/:id",
  updateMemberRules,
  handleValidationErrors,
  updateMemberPartial
);

// ─── DELETE /api/members/:id 
router.delete("/:id", deleteMemberById);

export default router;
