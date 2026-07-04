import { Router } from "express";
import {
  adminController,
  AdminController,
} from "@app/controllers/admin.controller";
import { authenticateToken } from "@middleware/auth";
import { requireRole } from "@middleware/auth";
import { asyncHandler } from "@middleware/asyncHandler";
import { validate } from "@middleware/validate";
import { Role } from "@shared/constants";
import {
  userQuerySchema,
  companyQuerySchema,
  adminParamsSchema,
} from "@app/schemas/admin.schema";

export const platformAdminRouter = Router();

// all admin routes require authentication + admin role
platformAdminRouter.use(authenticateToken);
platformAdminRouter.use(requireRole(Role.ADMIN));

// ── Stats ─────────────────────────────────────────────────────────────────────
platformAdminRouter.get(
  "/stats",
  asyncHandler((req, res) => adminController.getStats(req, res)),
);

// ── User Management ───────────────────────────────────────────────────────────
platformAdminRouter.get(
  "/users",
  validate(userQuerySchema, "query"),
  asyncHandler((req, res) => adminController.getUsers(req, res)),
);

platformAdminRouter.get(
  "/users/:id",
  validate(adminParamsSchema, "params"),
  asyncHandler((req, res) => adminController.getUserById(req, res)),
);

platformAdminRouter.delete(
  "/users/:id",
  validate(adminParamsSchema, "params"),
  asyncHandler((req, res) => adminController.deleteUser(req, res)),
);

platformAdminRouter.patch(
  "/users/:id/ban",
  validate(adminParamsSchema, "params"),
  asyncHandler((req, res) => adminController.toggleUserBan(req, res)),
);

// ── Company Management ────────────────────────────────────────────────────────
platformAdminRouter.get(
  "/companies",
  validate(companyQuerySchema, "query"),
  asyncHandler((req, res) => adminController.getCompanies(req, res)),
);

platformAdminRouter.get(
  "/companies/:id",
  validate(adminParamsSchema, "params"),
  asyncHandler((req, res) => adminController.getCompanyById(req, res)),
);

platformAdminRouter.patch(
  "/companies/:id/ban",
  validate(adminParamsSchema, "params"),
  asyncHandler((req, res) => adminController.toggleCompanyBan(req, res)),
);
