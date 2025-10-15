import express from "express";
import cors from "cors";
import helmet from "helmet";
import { PrismaClient } from "@prisma/client";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./utils/swagger";

// Route imports
import productMasterRoutes from "./routes/productMaster.routes";
import productVariantRoutes from "./routes/productVariant.routes";
import productBundleRoutes from "./routes/productBundle.routes";
import variantOptionRoutes from "./routes/variantOption.routes";

// Middleware imports
import { errorHandler } from "./middleware/errorHandler";
import { requestLogger } from "./middleware/requestLogger";

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Prisma Client
export const prisma = new PrismaClient();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Swagger Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Product Variant and Bundle Management API is running",
  });
});

// API Routes
app.use("/api/product-masters", productMasterRoutes);
app.use("/api/product-variants", productVariantRoutes);
app.use("/api/product-bundles", productBundleRoutes);
app.use("/api/variant-options", variantOptionRoutes);

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Start server
const startServer = async () => {
  try {
    await prisma.$connect();
    console.log("📦 Database connected successfully");

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(
        `📖 API documentation available at http://localhost:${PORT}/health`
      );
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n🛑 Shutting down server...");
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("\n🛑 Shutting down server...");
  await prisma.$disconnect();
  process.exit(0);
});

startServer();
