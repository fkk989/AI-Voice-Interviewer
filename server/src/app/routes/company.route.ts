import { Router } from "express";
import { companyController, CompanyController } from "@app/controllers/company.controller";
import { authenticateToken } from "@middleware/auth";
import { checkPermission } from "@middleware/checkPermission";
import { asyncHandler } from "@middleware/asyncHandler";
import { validate } from "@middleware/validate";
import {
  createCompanySchema,
  updateCompanySchema,
  inviteRecruiterSchema,
  companyParamsSchema,
  companyRecruiterParamsSchema,
  companyQuerySchema,
} from "@app/schemas/company.schema";

export const companyRouter = Router();

// all routes require authentication
companyRouter.use(authenticateToken);

// ── Company ───────────────────────────────────────────────────────────────────
companyRouter.get(
  "/",
  checkPermission("company", "read"),
  validate(companyQuerySchema, "query"),
  asyncHandler((req, res) => companyController.getMyCompanies(req, res)),
);

companyRouter.post(
  "/",
  checkPermission("company", "create"),
  validate(createCompanySchema),
  asyncHandler((req, res) => companyController.createCompany(req, res)),
);

companyRouter.get(
  "/:id",
  checkPermission("company", "read"),
  validate(companyParamsSchema, "params"),
  asyncHandler((req, res) => companyController.getCompanyById(req, res)),
);

companyRouter.patch(
  "/:id",
  checkPermission("company", "update"),
  validate(companyParamsSchema, "params"),
  validate(updateCompanySchema),
  asyncHandler((req, res) => companyController.updateCompany(req, res)),
);

// ── Team ──────────────────────────────────────────────────────────────────────
companyRouter.post(
  "/:id/invite",
  checkPermission("company", "invite"),
  validate(companyParamsSchema, "params"),
  validate(inviteRecruiterSchema),
  asyncHandler((req, res) => companyController.inviteRecruiter(req, res)),
);

companyRouter.get(
  "/:id/recruiters",
  checkPermission("company", "read"),
  validate(companyParamsSchema, "params"),
  validate(companyQuerySchema, "query"),
  asyncHandler((req, res) => companyController.getRecruiters(req, res)),
);

companyRouter.delete(
  "/:id/recruiters/:rid",
  checkPermission("company", "delete"),
  validate(companyRecruiterParamsSchema, "params"),
  asyncHandler((req, res) => companyController.removeRecruiter(req, res)),
);

// ── Candidates + Stats ────────────────────────────────────────────────────────
companyRouter.get(
  "/:id/candidates",
  checkPermission("company", "read"),
  validate(companyParamsSchema, "params"),
  validate(companyQuerySchema, "query"),
  asyncHandler((req, res) => companyController.getCandidates(req, res)),
);

companyRouter.get(
  "/:id/stats",
  checkPermission("company", "read"),
  validate(companyParamsSchema, "params"),
  asyncHandler((req, res) => companyController.getCompanyStats(req, res)),
);
