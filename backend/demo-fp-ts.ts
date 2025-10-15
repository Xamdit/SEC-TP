#!/usr/bin/env ts-node

/**
 * Demo script to test fp-ts integration and API endpoints
 */

import { pipe } from "fp-ts/function";
import * as E from "fp-ts/Either";
import * as TE from "fp-ts/TaskEither";
import * as O from "fp-ts/Option";
import axios from "axios";

// Import our fp-ts helpers
import {
  validateRequired,
  validateEmail,
  fromNullable,
  createSuccessResponse,
  tryCatchAsync,
  sequenceEither,
  logEither,
  logTaskEither,
} from "./src/utils/fp-ts-helpers";

const BASE_URL = "http://localhost:3000/api";

// === fp-ts Examples ===

console.log("🧪 Testing fp-ts functionality...\n");

// Example 1: Validation with Either
console.log("1. Validation Examples:");
const emailValidation = pipe(
  "test@example.com",
  validateEmail,
  logEither("Email validation")
);

const requiredValidation = pipe(
  "",
  (value) => validateRequired(value, "Value is required"),
  logEither("Required validation")
);

// Example 2: Option handling
console.log("\n2. Option Examples:");
const maybeValue = pipe(
  null,
  fromNullable,
  O.map((x: string) => x.toUpperCase()),
  O.getOrElse(() => "DEFAULT VALUE")
);
console.log("Option result:", maybeValue);

// Example 3: Combining validations
console.log("\n3. Combining Validations:");
const userValidation = pipe(
  ["test@example.com", "John Doe", ""],
  (data) =>
    sequenceEither([
      validateEmail(data[0]),
      validateRequired(data[1], "Name is required"),
      validateRequired(data[2], "Phone is required"),
    ]),
  logEither("User validation")
);

// === API Testing with fp-ts ===

console.log("\n🌐 Testing API endpoints with fp-ts...\n");

// Helper function to make API calls using TaskEither
const apiCall = <T>(url: string): TE.TaskEither<Error, T> =>
  tryCatchAsync(() =>
    axios.get<T>(`${BASE_URL}${url}`).then((response) => response.data)
  );

// Test API endpoints
const testAPIs = async () => {
  console.log("4. API Testing with TaskEither:");

  // Test product masters endpoint
  await pipe(
    apiCall("/product-masters?page=1&limit=3"),
    logTaskEither("Product Masters API"),
    TE.map((data) => {
      console.log("✅ Product Masters fetched successfully");
      return data;
    }),
    TE.mapLeft((error) => {
      console.log("❌ Product Masters API failed:", error.message);
      return error;
    })
  )();

  // Test health endpoint
  await pipe(
    apiCall("/health"),
    logTaskEither("Health Check API"),
    TE.map((data) => {
      console.log("✅ Health check successful");
      return data;
    }),
    TE.mapLeft((error) => {
      console.log("❌ Health check failed:", error.message);
      return error;
    })
  )();

  // Test non-existent endpoint (should fail)
  await pipe(
    apiCall("/nonexistent"),
    logTaskEither("Non-existent API"),
    TE.map((data) => {
      console.log("✅ Unexpected success");
      return data;
    }),
    TE.mapLeft((error) => {
      console.log(
        "❌ Expected error for non-existent endpoint:",
        error.message
      );
      return error;
    })
  )();
};

// Example 5: Complex data transformation
console.log("\n5. Complex Data Transformation:");
const processUserData = (rawData: any) =>
  pipe(
    rawData,
    E.fromNullable("Data is null"),
    E.chain((data) => validateRequired(data.name, "Name is required")),
    E.map((name) => ({ name: name.toUpperCase(), processed: true })),
    logEither("User data processing")
  );

const userData = { name: "john doe" };
const processedUser = processUserData(userData);

console.log("\n📝 Summary:");
console.log("- fp-ts provides powerful functional programming patterns");
console.log("- Either type helps with validation and error handling");
console.log("- Option type safely handles nullable values");
console.log("- TaskEither combines async operations with error handling");
console.log("- All patterns compose beautifully with pipe function");

console.log("\n🔥 Running API tests...");
testAPIs()
  .then(() => {
    console.log("\n✨ Demo completed!");
  })
  .catch((error) => {
    console.error("\n💥 Demo failed:", error.message);
  });
