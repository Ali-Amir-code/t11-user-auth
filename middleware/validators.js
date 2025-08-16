import { body } from "express-validator";
import validator from "validator";

export const registrationValidator = [
  body("fullName")
    .trim()
    .isLength({ min: 2 }).withMessage("Full Name must be at least 2 characters"),
  body("email")
    .trim()
    .custom(value => validator.isEmail(value)).withMessage("Invalid email format")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 8 }).withMessage("Password must be at least 8 characters long")
    .custom(value => {
      // password strength: at least one number and one letter
      if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
        throw new Error("Password must contain at least one letter and one number");
      }
      return true;
    }),
  body("confirmPassword")
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Passwords do not match");
      }
      return true;
    })
];

export const loginValidator = [
  body("email")
    .trim()
    .custom(value => validator.isEmail(value)).withMessage("Invalid email format")
    .normalizeEmail(),
  body("password").exists().withMessage("Password required")
];
