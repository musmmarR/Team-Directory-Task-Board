
import { body, validationResult } from "express-validator";

/** Shared field validators */
const nameValidator = body("name")
  .trim()
  .notEmpty().withMessage("Name is required")
  .isLength({ min: 2, max: 80 }).withMessage("Name must be 2–80 characters");

const emailValidator = body("email")
  .trim()
  .notEmpty().withMessage("Email is required")
  .isEmail().withMessage("Must be a valid email address")
  .normalizeEmail();

const roleValidator = body("role")
  .trim()
  .notEmpty().withMessage("Role is required")
  .isLength({ max: 60 }).withMessage("Role must be under 60 characters");

const departmentValidator = body("department")
  .trim()
  .notEmpty().withMessage("Department is required")
  .isIn(["Engineering", "Design", "Product", "Infrastructure", "Marketing", "Operations", "HR", "Finance"])
  .withMessage("Invalid department");

const statusValidator = body("status")
  .optional()
  .isIn(["active", "away", "offline"])
  .withMessage("Status must be active, away, or offline");

/** Validation rules for POST /api/members */
const createMemberRules = [
  nameValidator,
  emailValidator,
  roleValidator,
  departmentValidator,
  statusValidator,
];

/** Validation rules for PUT/PATCH /api/members/:id (all fields optional) */
const updateMemberRules = [
  body("name").optional().trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2–80 characters"),
  body("email").optional().trim().isEmail().withMessage("Must be a valid email address").normalizeEmail(),
  body("role").optional().trim().isLength({ max: 60 }).withMessage("Role must be under 60 characters"),
  body("department")
    .optional()
    .isIn(["Engineering", "Design", "Product", "Infrastructure", "Marketing", "Operations", "HR", "Finance"])
    .withMessage("Invalid department"),
  statusValidator,
];

/**
 * Middleware to check results of express-validator and return 422 on failure.
 */
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

export { createMemberRules, updateMemberRules, handleValidationErrors };
