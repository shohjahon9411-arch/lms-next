import express from "express";
import adminController from "../controllers/admins.js";
import middleware from '../middlewares/validations.js'
import authGuard from "../middlewares/auth.guard.js";
import roleGuard from "../middlewares/role.guard.js";

const router = express.Router();

router
    .get('/admins/all', authGuard, roleGuard('admin'), adminController.getAllAdmins)
    .post("/admins", authGuard, roleGuard('admin'), middleware.createAdmin, adminController.createAdmin)
    .put('/admins/:adminId', authGuard, roleGuard('admin'), middleware.updateAdminMiddle, adminController.updateAdmin)
    .delete('/admins/:adminId', authGuard, roleGuard('admin'), adminController.deleteAdmin)

export default router;
