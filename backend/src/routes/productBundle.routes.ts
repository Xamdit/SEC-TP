import { Router } from "express";
import { ProductBundleController } from "../controllers/productBundle.controller";

const router = Router();
const productBundleController = new ProductBundleController();

/**
 * @swagger
 * /api/product-bundles:
 *   get:
 *     summary: Get all product bundles with pagination
 *     tags: [Product Bundles]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for bundle name or description
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *     responses:
 *       200:
 *         description: List of product bundles
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 */
router.get("/", productBundleController.getAll.bind(productBundleController));

/**
 * @swagger
 * /api/product-bundles/{id}:
 *   get:
 *     summary: Get product bundle by ID with items
 *     tags: [Product Bundles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product bundle ID
 *       - in: query
 *         name: includeItems
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include bundle items in response
 *     responses:
 *       200:
 *         description: Product bundle details
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ProductBundle'
 *       404:
 *         description: Product bundle not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/:id",
  productBundleController.getById.bind(productBundleController)
);

/**
 * @swagger
 * /api/product-bundles:
 *   post:
 *     summary: Create new product bundle
 *     tags: [Product Bundles]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProductBundleDto'
 *     responses:
 *       201:
 *         description: Product bundle created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ProductBundle'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/", productBundleController.create.bind(productBundleController));

/**
 * @swagger
 * /api/product-bundles/{id}:
 *   put:
 *     summary: Update product bundle
 *     tags: [Product Bundles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product bundle ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProductBundleDto'
 *     responses:
 *       200:
 *         description: Product bundle updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ProductBundle'
 *       404:
 *         description: Product bundle not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put(
  "/:id",
  productBundleController.update.bind(productBundleController)
);

/**
 * @swagger
 * /api/product-bundles/{id}:
 *   delete:
 *     summary: Delete product bundle
 *     tags: [Product Bundles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product bundle ID
 *     responses:
 *       200:
 *         description: Product bundle deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Product bundle not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  "/:id",
  productBundleController.delete.bind(productBundleController)
);

/**
 * @swagger
 * /api/product-bundles/{id}/stock:
 *   get:
 *     summary: Get available stock for a product bundle
 *     tags: [Product Bundles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product bundle ID
 *     responses:
 *       200:
 *         description: Available stock for the bundle
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         availableQuantity:
 *                           type: integer
 *                           description: Maximum quantity that can be fulfilled
 *                         limitingVariant:
 *                           type: string
 *                           description: The variant that limits quantity
 *       404:
 *         description: Product bundle not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/:id/stock",
  productBundleController.getBundleStock.bind(productBundleController)
);

export default router;
