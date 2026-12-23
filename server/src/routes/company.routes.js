import express from "express";

import companyController from "../controllers/company.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import permissionMiddleware from "../middleware/permission.middleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("company.view"),
  companyController.getCompanies,
);
/**
 * Giriş yapan Çalışanın şirketi
 */
router.get(
  "/me",
  authMiddleware.authenticate,
  permissionMiddleware("company.view"),
  companyController.getCurrentCompany,
);

/**
 * ID ile şirket getir
 */
router.get(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("company.view"),
  companyController.getCompanyById,
);

/**
 * Yeni şirket oluştur
 */
router.post(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("company.create"),
  companyController.createCompany,
);

/**
 * Şirket güncelle
 */
router.put(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("company.update"),
  companyController.updateCompany,
);

/**
 * Şirket sil
 */
router.delete(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("company.delete"),
  companyController.deleteCompany,
);

export default router;
