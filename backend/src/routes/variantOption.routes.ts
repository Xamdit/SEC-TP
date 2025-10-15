import { Router } from "express";
import { VariantOptionController } from "../controllers/variantOption.controller";

const router = Router();
const variantOptionController = new VariantOptionController();

/**
 * @swagger
 * /api/variant-options:
 *   get:
 *     summary: Get all variant options with values
 *     tags: [Variant Options]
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
 *         description: Search term for option name
 *     responses:
 *       200:
 *         description: List of variant options
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse'
 */
router.get("/", variantOptionController.getAll.bind(variantOptionController));

/**
 * @swagger
 * /api/variant-options/{id}:
 *   get:
 *     summary: Get variant option by ID with values
 *     tags: [Variant Options]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Variant option ID
 *       - in: query
 *         name: includeValues
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include option values in response
 *     responses:
 *       200:
 *         description: Variant option details
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/VariantOption'
 *       404:
 *         description: Variant option not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  "/:id",
  variantOptionController.getById.bind(variantOptionController)
);

/**
 * @swagger
 * /api/variant-options:
 *   post:
 *     summary: Create new variant option
 *     tags: [Variant Options]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateVariantOptionDto'
 *     responses:
 *       201:
 *         description: Variant option created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/VariantOption'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/", variantOptionController.create.bind(variantOptionController));

/**
 * @swagger
 * /api/variant-options/{id}:
 *   put:
 *     summary: Update variant option
 *     tags: [Variant Options]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Variant option ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateVariantOptionDto'
 *     responses:
 *       200:
 *         description: Variant option updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/VariantOption'
 *       404:
 *         description: Variant option not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put(
  "/:id",
  variantOptionController.update.bind(variantOptionController)
);

/**
 * @swagger
 * /api/variant-options/{id}:
 *   delete:
 *     summary: Delete variant option
 *     tags: [Variant Options]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Variant option ID
 *     responses:
 *       200:
 *         description: Variant option deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Variant option not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete(
  "/:id",
  variantOptionController.delete.bind(variantOptionController)
);

/**
 * @swagger
 * /api/variant-options/{id}/values:
 *   post:
 *     summary: Add values to variant option
 *     tags: [Variant Options]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Variant option ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               values:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of values to add
 *     responses:
 *       200:
 *         description: Values added successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/VariantOption'
 *       404:
 *         description: Variant option not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  "/:id/values",
  variantOptionController.addValues.bind(variantOptionController)
);

export default router;
