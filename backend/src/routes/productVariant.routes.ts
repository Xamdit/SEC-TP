import { Router } from "express";
import { ProductVariantController } from "../controllers/productVariant.controller";

const router = Router();
const productVariantController = new ProductVariantController();

/**
 * @swagger
 * /api/product-variants:
 *   get:
 *     summary: Get all product variants with pagination
 *     tags: [Product Variants]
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
 *         name: masterId
 *         schema:
 *           type: string
 *         description: Filter by product master ID
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for SKU or variant code
 *     responses:
 *       200:
 *         description: List of product variants
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 */
router.get("/", productVariantController.getAll.bind(productVariantController));

/**
 * @swagger
 * /api/product-variants/{id}:
 *   get:
 *     summary: Get product variant by ID with options
 *     tags: [Product Variants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product variant ID
 *       - in: query
 *         name: includeOptions
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include variant options in response
 *     responses:
 *       200:
 *         description: Product variant details
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ProductVariant'
 *       404:
 *         description: Product variant not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/:id",
  productVariantController.getById.bind(productVariantController)
);

/**
 * @swagger
 * /api/product-variants:
 *   post:
 *     summary: Create new product variant
 *     tags: [Product Variants]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProductVariantDto'
 *     responses:
 *       201:
 *         description: Product variant created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ProductVariant'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/",
  productVariantController.create.bind(productVariantController)
);

/**
 * @swagger
 * /api/product-variants/{id}:
 *   put:
 *     summary: Update product variant
 *     tags: [Product Variants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product variant ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProductVariantDto'
 *     responses:
 *       200:
 *         description: Product variant updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ProductVariant'
 *       404:
 *         description: Product variant not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put(
  "/:id",
  productVariantController.update.bind(productVariantController)
);

/**
 * @swagger
 * /api/product-variants/{id}:
 *   delete:
 *     summary: Delete product variant
 *     tags: [Product Variants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product variant ID
 *     responses:
 *       200:
 *         description: Product variant deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Product variant not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  "/:id",
  productVariantController.delete.bind(productVariantController)
);

/**
 * @swagger
 * /api/product-variants/product/{productId}:
 *   get:
 *     summary: Get all variants for a specific product
 *     tags: [Product Variants]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       200:
 *         description: List of variants for the product
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/ProductVariant'
 *       404:
 *         description: Product not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/product/:productId",
  productVariantController.getByProductId.bind(productVariantController)
);

export default router;
