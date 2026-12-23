import express from "express";

import customerController from "../controllers/customer.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import permissionMiddleware from "../middleware/permission.middleware.js";

const router = express.Router();

/**
 * Tüm müşteriler
 */
router.get(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("customers.view"),
  customerController.getCustomers,
);

/**
 * Filtreler
 */
router.get(
  "/filters",
  authMiddleware.authenticate,
  permissionMiddleware("customers.view"),
  customerController.getFilters,
);

/**
 * Şehirler
 */
router.get(
  "/cities",
  authMiddleware.authenticate,
  permissionMiddleware("customers.view"),
  customerController.getCities,
);

/**
 * Ülkeler
 */
router.get(
  "/countries",
  authMiddleware.authenticate,
  permissionMiddleware("customers.view"),
  customerController.getCountries,
);

/**
 * Müşteri arama
 */
router.get(
  "/search",
  authMiddleware.authenticate,
  permissionMiddleware("customers.view"),
  customerController.searchCustomers,
);

/**
 * ID ile müşteri
 */
router.get(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("customers.view"),
  customerController.getCustomerById,
);

/**
 * Yeni müşteri
 */
router.post(
  "/",
  authMiddleware.authenticate,
  permissionMiddleware("customers.create"),
  customerController.createCustomer,
);

/**
 * Güncelle
 */
router.put(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("customers.update"),
  customerController.updateCustomer,
);

/**
 * Sil
 */
router.delete(
  "/:id",
  authMiddleware.authenticate,
  permissionMiddleware("customers.delete"),
  customerController.deleteCustomer,
);

export default router;
