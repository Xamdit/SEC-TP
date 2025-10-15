import { Request, Response, NextFunction } from "express";
import {
  ProductBundleService,
  CreateProductBundleDto,
  UpdateProductBundleDto,
} from "../services/productBundle.service";
import { CustomError } from "../middleware/errorHandler";

export class ProductBundleController {
  private productBundleService: ProductBundleService;

  constructor() {
    this.productBundleService = new ProductBundleService();
  }

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;

      const result = await this.productBundleService.getAll({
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
      const productBundle = await this.productBundleService.getById(id);

      if (!productBundle) {
        const error: CustomError = new Error("Product Bundle not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        data: productBundle,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const createData: CreateProductBundleDto = req.body;

      const productBundle = await this.productBundleService.create(createData);

      res.status(201).json({
        success: true,
        data: productBundle,
        message: "Product Bundle created successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updateData: UpdateProductBundleDto = req.body;

      const productBundle = await this.productBundleService.update(
        id,
        updateData
      );

      if (!productBundle) {
        const error: CustomError = new Error("Product Bundle not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        data: productBundle,
        message: "Product Bundle updated successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const deleted = await this.productBundleService.delete(id);

      if (!deleted) {
        const error: CustomError = new Error("Product Bundle not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        message: "Product Bundle deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async getBundleStock(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const stockInfo = await this.productBundleService.getBundleStock(id);

      if (!stockInfo) {
        const error: CustomError = new Error("Product Bundle not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        data: stockInfo,
      });
    } catch (error) {
      next(error);
    }
  }
}
