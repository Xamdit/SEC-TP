import { Request, Response, NextFunction } from "express";
import {
  ProductMasterService,
  CreateProductMasterDto,
  UpdateProductMasterDto,
  BatchCreateVariantsDto,
} from "../services/productMaster.service";
import { CustomError } from "../middleware/errorHandler";

export class ProductMasterController {
  private productMasterService: ProductMasterService;

  constructor() {
    this.productMasterService = new ProductMasterService();
  }

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;
      const category = req.query.category as string;

      const result = await this.productMasterService.getAll({
        page,
        limit,
        search,
        category,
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
        const error: CustomError = new Error("Product ID is required");
        error.statusCode = 400;
        throw error;
      }

      const includeVariants = req.query.includeVariants === "true";

      const productMaster = await this.productMasterService.getById(
        id,
        includeVariants
      );

      if (!productMaster) {
        const error: CustomError = new Error("Product Master not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        data: productMaster,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const createData: CreateProductMasterDto = req.body;

      const productMaster = await this.productMasterService.create(createData);

      res.status(201).json({
        success: true,
        data: productMaster,
        message: "Product Master created successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      if (!id) {
        const error: CustomError = new Error("Product ID is required");
        error.statusCode = 400;
        throw error;
      }

      const updateData: UpdateProductMasterDto = req.body;

      const productMaster = await this.productMasterService.update(
        id,
        updateData
      );

      if (!productMaster) {
        const error: CustomError = new Error("Product Master not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        data: productMaster,
        message: "Product Master updated successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      if (!id) {
        const error: CustomError = new Error("Product ID is required");
        error.statusCode = 400;
        throw error;
      }

      const deleted = await this.productMasterService.delete(id);

      if (!deleted) {
        const error: CustomError = new Error("Product Master not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        message: "Product Master deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async batchCreateVariants(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      if (!id) {
        const error: CustomError = new Error("Product ID is required");
        error.statusCode = 400;
        throw error;
      }

      const batchData: BatchCreateVariantsDto = req.body;

      const variants = await this.productMasterService.batchCreateVariants(
        id,
        batchData
      );

      res.status(201).json({
        success: true,
        data: variants,
        message: `${variants.length} variants created successfully`,
      });
    } catch (error) {
      next(error);
    }
  }
}
