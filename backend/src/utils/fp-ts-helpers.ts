import { pipe } from "fp-ts/function";
import { Either, isLeft, isRight } from "fp-ts/Either";
import { TaskEither } from "fp-ts/TaskEither";
import { Option } from "fp-ts/Option";
import * as E from "fp-ts/Either";
import * as TE from "fp-ts/TaskEither";
import * as O from "fp-ts/Option";
import { Request, Response, NextFunction } from "express";

// === Type Definitions ===

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: string[];
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface CustomError extends Error {
  statusCode?: number;
}

// === Validation Helpers ===

export const validateRequired = (
  value: any,
  errorMessage: string
): Either<string, string> => {
  if (!value || (typeof value === "string" && value.trim() === "")) {
    return E.left(errorMessage);
  }
  return E.right(value as string);
};

export const validatePositiveNumber = (
  value: any,
  errorMessage: string
): Either<string, number> => {
  const num = Number(value);
  if (isNaN(num) || num <= 0) {
    return E.left(errorMessage);
  }
  return E.right(num);
};

export const validateEmail = (email: string): Either<string, string> => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return E.left("Invalid email format");
  }
  return E.right(email);
};

// === Option Helpers ===

export const fromNullable = O.fromNullable;

export const getOrElse =
  <A>(defaultValue: A) =>
  (option: Option<A>): A =>
    pipe(
      option,
      O.getOrElse(() => defaultValue)
    );

export const mapOption =
  <A, B>(f: (a: A) => B) =>
  (option: Option<A>): Option<B> =>
    pipe(option, O.map(f));

// === Either Helpers ===

export const mapError =
  <E1, E2, A>(f: (e: E1) => E2) =>
  (either: Either<E1, A>): Either<E2, A> =>
    pipe(either, E.mapLeft(f));

export const chainEither =
  <E, A, B>(f: (a: A) => Either<E, B>) =>
  (either: Either<E, A>): Either<E, B> =>
    pipe(either, E.chain(f));

export const fromPredicate =
  <A>(predicate: (a: A) => boolean, onFalse: (a: A) => string) =>
  (value: A): Either<string, A> =>
    predicate(value) ? E.right(value) : E.left(onFalse(value));

// === TaskEither Helpers ===

export const fromPromise = <A>(promise: Promise<A>): TaskEither<Error, A> =>
  TE.tryCatch(
    () => promise,
    (error) => error as Error
  );

export const mapTE =
  <E, A, B>(f: (a: A) => B) =>
  (taskEither: TaskEither<E, A>): TaskEither<E, B> =>
    pipe(taskEither, TE.map(f));

export const chainTE =
  <E, A, B>(f: (a: A) => TaskEither<E, B>) =>
  (taskEither: TaskEither<E, A>): TaskEither<E, B> =>
    pipe(taskEither, TE.chain(f));

export const mapErrorTE =
  <E1, E2, A>(f: (e: E1) => E2) =>
  (taskEither: TaskEither<E1, A>): TaskEither<E2, A> =>
    pipe(taskEither, TE.mapLeft(f));

// === Response Helpers ===

export const createSuccessResponse = <T>(
  data: T,
  message?: string,
  statusCode: number = 200
): { response: ApiResponse<T>; statusCode: number } => ({
  response: {
    success: true,
    data,
    message,
  },
  statusCode,
});

export const createErrorResponse = (
  error: string | string[],
  statusCode: number = 400
): { response: ApiResponse; statusCode: number } => ({
  response: {
    success: false,
    error: Array.isArray(error) ? undefined : error,
    errors: Array.isArray(error) ? error : undefined,
  },
  statusCode,
});

export const createPaginatedResponse = <T>(
  data: T[],
  pagination: { page: number; limit: number; total: number; pages: number },
  message?: string
): PaginatedResponse<T> => ({
  success: true,
  data,
  pagination,
  message,
});

// === Express Handler Helpers ===

export const handleTaskEither =
  (res: Response, next: NextFunction) =>
  async (taskEither: TaskEither<any, any>): Promise<void> => {
    try {
      const result = await taskEither();

      if (isLeft(result)) {
        const error = result.left;
        if (error && typeof error === "object" && "statusCode" in error) {
          const customError = error as CustomError;
          res
            .status(customError.statusCode || 500)
            .json(createErrorResponse(customError.message).response);
        } else {
          res.status(400).json(createErrorResponse(String(error)).response);
        }
      } else {
        const data = result.right;
        if (
          data &&
          typeof data === "object" &&
          "response" in data &&
          "statusCode" in data
        ) {
          res.status(data.statusCode).json(data.response);
        } else {
          res.json(createSuccessResponse(data).response);
        }
      }
    } catch (error) {
      next(error);
    }
  };

export const handleEither =
  (res: Response, next: NextFunction) =>
  (either: Either<any, any>): void => {
    if (isLeft(either)) {
      const error = either.left;
      if (error && typeof error === "object" && "statusCode" in error) {
        const customError = error as CustomError;
        res
          .status(customError.statusCode || 500)
          .json(createErrorResponse(customError.message).response);
      } else {
        res.status(400).json(createErrorResponse(String(error)).response);
      }
    } else {
      const data = either.right;
      res.json(createSuccessResponse(data).response);
    }
  };

// === Functional Composition Helpers ===

export const compose =
  <A, B, C>(f: (b: B) => C, g: (a: A) => B) =>
  (a: A): C =>
    f(g(a));

export const flow = <A extends unknown[], B>(f: (...args: A) => B) => f;

// === Array Helpers ===

export const sequenceEither = <E, A>(
  eithers: Array<Either<E, A>>
): Either<E, A[]> => {
  const results: A[] = [];
  for (const either of eithers) {
    if (isLeft(either)) {
      return either;
    }
    results.push(either.right);
  }
  return E.right(results);
};

export const traverseEither =
  <E, A, B>(f: (a: A) => Either<E, B>) =>
  (as: A[]): Either<E, B[]> =>
    sequenceEither(as.map(f));

export const sequenceTaskEither = <E, A>(
  taskEithers: Array<TaskEither<E, A>>
): TaskEither<E, A[]> =>
  pipe(taskEithers, TE.sequenceArray) as TaskEither<E, A[]>;

// === Utility Functions ===

export const tryCatch = <A>(f: () => A): Either<Error, A> => {
  try {
    return E.right(f());
  } catch (error) {
    return E.left(error as Error);
  }
};

export const tryCatchAsync = <A>(f: () => Promise<A>): TaskEither<Error, A> =>
  TE.tryCatch(f, (error) => error as Error);

export const ifElse =
  <A, B>(
    predicate: (a: A) => boolean,
    onTrue: (a: A) => B,
    onFalse: (a: A) => B
  ) =>
  (a: A): B =>
    predicate(a) ? onTrue(a) : onFalse(a);

// === Debug Helpers ===

export const tapEither =
  <E, A>(f: (a: A) => void) =>
  (either: Either<E, A>): Either<E, A> => {
    if (isRight(either)) {
      f(either.right);
    }
    return either;
  };

export const tapTaskEither =
  <E, A>(f: (a: A) => void) =>
  (taskEither: TaskEither<E, A>): TaskEither<E, A> =>
    pipe(
      taskEither,
      TE.map((a) => {
        f(a);
        return a;
      })
    );

export const logEither =
  <E, A>(label: string) =>
  (either: Either<E, A>): Either<E, A> => {
    console.log(`[${label}]`, either);
    return either;
  };

export const logTaskEither =
  <E, A>(label: string) =>
  (taskEither: TaskEither<E, A>): TaskEither<E, A> =>
    pipe(
      taskEither,
      TE.map((result) => {
        console.log(`[${label}] Success:`, result);
        return result;
      }),
      TE.mapLeft((error) => {
        console.log(`[${label}] Error:`, error);
        return error;
      })
    );
