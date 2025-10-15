import { Request, Response, NextFunction } from "express";
import { pipe } from "fp-ts/function";
import { TaskEither } from "fp-ts/TaskEither";
import { Either } from "fp-ts/Either";
import * as TE from "fp-ts/TaskEither";
import * as E from "fp-ts/Either";
import * as O from "fp-ts/Option";
import {
  ProductMasterService,
  CreateProductMasterDto,
  UpdateProductMasterDto,
  BatchCreateVariantsDto,
} from "../services/productMaster.service";
import { CustomError } from "../middleware/errorHandler";
import {
  validateRequired,
  handleTaskEither,
  createSuccessResponse,
  createErrorResponse,
} from "../utils/fp-ts-helpers";

export class ProductMasterControllerFp {
  private productMasterService: ProductMasterService;

  constructor() {
    this.productMasterService = new ProductMasterService();
  }

  async getAll(req: Request, res: Response, next: NextFunction) {
    const parseQuery = (): Either<
      string,
      {
        page: number;
        limit: number;
        search?: string;
        category?: string;
      }
    > => {
      return pipe(
        E.Do,
        E.bind("page", () => E.right(parseInt(req.query.page as string) || 1)),
        E.bind("limit", () =>
          E.right(parseInt(req.query.limit as string) || 10)
        ),
        E.bind("search", () => E.right(req.query.search as string)),
        E.bind("category", () => E.right(req.query.category as string))
      );
    };

    const getAllTE = (params: any): TaskEither<Error, any> =>
      TE.tryCatch(
        () => this.productMasterService.getAll(params),
        (error) => error as Error
      );

    await pipe(
      parseQuery(),
      TE.fromEither,
      TE.chain(getAllTE),
      handleTaskEither(res, next)
    )();
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    const validateAndParseParams = (): Either<
      string,
      {
        id: string;
        includeVariants: boolean;
      }
    > => {
      return pipe(
        E.Do,
        E.bind("id", () =>
          validateRequired(req.params.id, "Product ID is required")
        ),
        E.bind("includeVariants", () =>
          E.right(req.query.includeVariants === "true")
        )
      );
    };

    const getByIdTE = (params: {
      id: string;
      includeVariants: boolean;
    }): TaskEither<Error, any> =>
      TE.tryCatch(
        () =>
          this.productMasterService.getById(params.id, params.includeVariants),
        (error) => error as Error
      );

    const validateExists = (productMaster: any): Either<CustomError, any> => {
      if (!productMaster) {
        const error: CustomError = new Error("Product Master not found");
        error.statusCode = 404;
        return E.left(error);
      }
      return E.right(productMaster);
    };

    await pipe(
      validateAndParseParams(),
      TE.fromEither,
      TE.chain(getByIdTE),
      TE.chainEitherK(validateExists),
      TE.map((data) => createSuccessResponse(data)),
      handleTaskEither(res, next)
    )();
  }

  async create(req: Request, res: Response, next: NextFunction) {
    const validateCreateData = (): Either<string, CreateProductMasterDto> => {
      // In a real implementation, you'd use io-ts for runtime validation
      const createData = req.body;
      if (!createData.name) {
        return E.left("Product name is required");
      }
      return E.right(createData);
    };

    const createTE = (data: CreateProductMasterDto): TaskEither<Error, any> =>
      TE.tryCatch(
        () => this.productMasterService.create(data),
        (error) => error as Error
      );

    await pipe(
      validateCreateData(),
      TE.fromEither,
      TE.chain(createTE),
      TE.map((data) =>
        createSuccessResponse(data, "Product Master created successfully", 201)
      ),
      handleTaskEither(res, next)
    )();
  }

  async update(req: Request, res: Response, next: NextFunction) {
    const validateUpdateParams = (): Either<
      string,
      {
        id: string;
        updateData: UpdateProductMasterDto;
      }
    > => {
      return pipe(
        E.Do,
        E.bind("id", () =>
          validateRequired(req.params.id, "Product ID is required")
        ),
        E.bind("updateData", () => E.right(req.body))
      );
    };

    const updateTE = (params: {
      id: string;
      updateData: UpdateProductMasterDto;
    }): TaskEither<Error, any> =>
      TE.tryCatch(
        () => this.productMasterService.update(params.id, params.updateData),
        (error) => error as Error
      );

    const validateUpdated = (productMaster: any): Either<CustomError, any> => {
      if (!productMaster) {
        const error: CustomError = new Error("Product Master not found");
        error.statusCode = 404;
        return E.left(error);
      }
      return E.right(productMaster);
    };

    await pipe(
      validateUpdateParams(),
      TE.fromEither,
      TE.chain(updateTE),
      TE.chainEitherK(validateUpdated),
      TE.map((data) =>
        createSuccessResponse(data, "Product Master updated successfully")
      ),
      handleTaskEither(res, next)
    )();
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    const validateId = (): Either<string, string> =>
      validateRequired(req.params.id, "Product ID is required");

    const deleteTE = (id: string): TaskEither<Error, boolean> =>
      TE.tryCatch(
        () => this.productMasterService.delete(id),
        (error) => error as Error
      );

    const validateDeleted = (
      deleted: boolean
    ): Either<CustomError, boolean> => {
      if (!deleted) {
        const error: CustomError = new Error("Product Master not found");
        error.statusCode = 404;
        return E.left(error);
      }
      return E.right(deleted);
    };

    await pipe(
      validateId(),
      TE.fromEither,
      TE.chain(deleteTE),
      TE.chainEitherK(validateDeleted),
      TE.map(() =>
        createSuccessResponse(null, "Product Master deleted successfully")
      ),
      handleTaskEither(res, next)
    )();
  }

  async batchCreateVariants(req: Request, res: Response, next: NextFunction) {
    const validateBatchParams = (): Either<
      string,
      {
        id: string;
        batchData: BatchCreateVariantsDto;
      }
    > => {
      return pipe(
        E.Do,
        E.bind("id", () =>
          validateRequired(req.params.id, "Product ID is required")
        ),
        E.bind("batchData", () => E.right(req.body))
      );
    };

    const batchCreateTE = (params: {
      id: string;
      batchData: BatchCreateVariantsDto;
    }): TaskEither<Error, any> =>
      TE.tryCatch(
        () =>
          this.productMasterService.batchCreateVariants(
            params.id,
            params.batchData
          ),
        (error) => error as Error
      );

    await pipe(
      validateBatchParams(),
      TE.fromEither,
      TE.chain(batchCreateTE),
      TE.map((data) =>
        createSuccessResponse(
          data,
          "Product Variants created successfully",
          201
        )
      ),
      handleTaskEither(res, next)
    )();
  }
}
