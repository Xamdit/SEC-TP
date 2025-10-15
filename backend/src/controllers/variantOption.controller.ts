import { Request, Response, NextFunction } from "express";
import {
  VariantOptionService,
  CreateVariantOptionDto,
  UpdateVariantOptionDto,
} from "../services/variantOption.service";
import { CustomError } from "../middleware/errorHandler";

export class VariantOptionController {
  private variantOptionService: VariantOptionService;

  constructor() {
    this.variantOptionService = new VariantOptionService();
  }

  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const variantOptions = await this.variantOptionService.getAll();

      res.json({
        success: true,
        data: variantOptions,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const variantOption = await this.variantOptionService.getById(id);

      if (!variantOption) {
        const error: CustomError = new Error("Variant Option not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        data: variantOption,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const createData: CreateVariantOptionDto = req.body;

      const variantOption = await this.variantOptionService.create(createData);

      res.status(201).json({
        success: true,
        data: variantOption,
        message: "Variant Option created successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updateData: UpdateVariantOptionDto = req.body;

      const variantOption = await this.variantOptionService.update(
        id,
        updateData
      );

      if (!variantOption) {
        const error: CustomError = new Error("Variant Option not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        data: variantOption,
        message: "Variant Option updated successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const deleted = await this.variantOptionService.delete(id);

      if (!deleted) {
        const error: CustomError = new Error("Variant Option not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        message: "Variant Option deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }

  async addValues(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { values } = req.body;

      if (!values || !Array.isArray(values) || values.length === 0) {
        const error: CustomError = new Error(
          "Values array is required and must not be empty"
        );
        error.statusCode = 400;
        throw error;
      }

      const variantOption = await this.variantOptionService.addValues(
        id,
        values
      );

      if (!variantOption) {
        const error: CustomError = new Error("Variant Option not found");
        error.statusCode = 404;
        throw error;
      }

      res.json({
        success: true,
        data: variantOption,
        message: "Values added successfully",
      });
    } catch (error) {
      next(error);
    }
  }
}
