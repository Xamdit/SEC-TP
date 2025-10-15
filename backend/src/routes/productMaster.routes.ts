import { Router } from "express";
import { ProductMasterController } from "../controllers/productMaster.controller";

const router = Router();
const productMasterController = new ProductMasterController();

/**
 * @swagger
 * /api/product-masters:
 *   get:
 *     summary: Get all product masters with pagination
 *     tags: [Product Masters]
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
 *         description: Search term for name or description
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *     responses:
 *       200:
 *         description: List of product masters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 */
router.get("/", productMasterController.getAll.bind(productMasterController));

/**
 * @swagger
 * /api/product-masters/{id}:
 *   get:
 *     summary: Get product master by ID with optional variants
 *     tags: [Product Masters]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product master ID
 *       - in: query
 *         name: includeVariants
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include variants in response
 *     responses:
 *       200:
 *         description: Product master details
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ProductMaster'
 *       404:
 *         description: Product master not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/:id",
  productMasterController.getById.bind(productMasterController)
);

/**
 * @swagger
 * /api/product-masters:
 *   post:
 *     summary: Create new product master
 *     tags: [Product Masters]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProductMasterDto'
 *     responses:
 *       201:
 *         description: Product master created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ProductMaster'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/", productMasterController.create.bind(productMasterController));

/**
 * @swagger
 * /api/product-masters/{id}:
 *   put:
 *     summary: Update product master
 *     tags: [Product Masters]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product master ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProductMasterDto'
 *     responses:
 *       200:
 *         description: Product master updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ProductMaster'
 *       404:
 *         description: Product master not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put(
  "/:id",
  productMasterController.update.bind(productMasterController)
);

/**
 * @swagger
 * /api/product-masters/{id}:
 *   delete:
 *     summary: Delete product master
 *     tags: [Product Masters]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product master ID
 *     responses:
 *       200:
 *         description: Product master deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Product master not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  "/:id",
  productMasterController.delete.bind(productMasterController)
);

// POST /api/product-masters/:id/variants/batch - Batch create variants
router.post(
  "/:id/variants/batch",
  productMasterController.batchCreateVariants.bind(productMasterController)
);

export default router;
