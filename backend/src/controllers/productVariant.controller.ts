import { Request, Response, NextFunction } from "express";
import {
  ProductVariantService,
  UpdateProductVariantDto,
} from "../services/productVariant.service";
import { CreateProductVariantDto } from "../services/productMaster.service";
import { CustomError } from "../middleware/errorHandler";

export class ProductVariantController {
  private productVariantService: ProductVariantService;

  constructor() {
    this.productVariantService = new ProductVariantService();
  }

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;

      const result = await this.productVariantService.getAll({
        page,
        limit,
        search,
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      if (!id) {
        const error: CustomError = new Error("Product Variant ID is required");
        error.statusCode = 400;
        throw error;
      }

      const productVariant = await this.productVariantService.getById(id);

      if (!productVariant) {
        const error: CustomError = new Error("Product Variant not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        data: productVariant,
      });
    } catch (error) {
      next(error);
    }
  }

  async getByProductId(req: Request, res: Response, next: NextFunction) {
    try {
      const { productId } = req.params;

      if (!productId) {
        const error: CustomError = new Error("Product ID is required");
        error.statusCode = 400;
        throw error;
      }

      const variants = await this.productVariantService.getByProductId(
        productId
      );

      res.json({
        success: true,
        data: variants,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const createData: CreateProductVariantDto = req.body;

      const productVariant = await this.productVariantService.create(
        createData
      );

      res.status(201).json({
        success: true,
        data: productVariant,
        message: "Product Variant created successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      if (!id) {
        const error: CustomError = new Error("Product Variant ID is required");
        error.statusCode = 400;
        throw error;
      }

      const updateData: UpdateProductVariantDto = req.body;

      const productVariant = await this.productVariantService.update(
        id,
        updateData
      );

      if (!productVariant) {
        const error: CustomError = new Error("Product Variant not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        data: productVariant,
        message: "Product Variant updated successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      if (!id) {
        const error: CustomError = new Error("Product Variant ID is required");
        error.statusCode = 400;
        throw error;
      }

      const deleted = await this.productVariantService.delete(id);

      if (!deleted) {
        const error: CustomError = new Error("Product Variant not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        message: "Product Variant deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
}
