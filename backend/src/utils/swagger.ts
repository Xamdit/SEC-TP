import swaggerJSDoc from "swagger-jsdoc";
import { Request, Response } from "express";

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Product Variant and Bundle Management API",
      version: "1.0.0",
      description:
        "A comprehensive API for managing product variants and bundles with complex inventory logic",
      contact: {
        name: "API Support",
        email: "support@example.com",
      },
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Development server",
      },
    ],
    tags: [
      {
        name: "Product Masters",
        description: "Operations related to product masters",
      },
      {
        name: "Product Variants",
        description: "Operations related to product variants",
      },
      {
        name: "Product Bundles",
        description: "Operations related to product bundles",
      },
      {
        name: "Variant Options",
        description: "Operations related to variant options",
      },
      {
        name: "Health",
        description: "Health check endpoints",
      },
    ],
    components: {
      schemas: {
        ProductMaster: {
          type: "object",
          required: ["id", "name", "createdAt", "updatedAt"],
          properties: {
            id: { type: "string", description: "Unique identifier" },
            name: { type: "string", description: "Product name" },
            description: {
              type: "string",
              nullable: true,
              description: "Product description",
            },
            category: {
              type: "string",
              nullable: true,
              description: "Product category",
            },
            brand: {
              type: "string",
              nullable: true,
              description: "Product brand",
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            variants: {
              type: "array",
              items: { $ref: "#/components/schemas/ProductVariant" },
            },
          },
        },
        ProductVariant: {
          type: "object",
          required: [
            "id",
            "sku",
            "productMasterId",
            "price",
            "stock",
            "isActive",
            "createdAt",
            "updatedAt",
          ],
          properties: {
            id: { type: "string", description: "Unique identifier" },
            sku: { type: "string", description: "Stock Keeping Unit" },
            productMasterId: {
              type: "string",
              description: "Reference to product master",
            },
            price: {
              type: "number",
              format: "decimal",
              description: "Variant price",
            },
            stock: { type: "integer", description: "Available stock quantity" },
            isActive: {
              type: "boolean",
              description: "Whether variant is active",
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            productMaster: { $ref: "#/components/schemas/ProductMaster" },
            variantOptions: {
              type: "array",
              items: { $ref: "#/components/schemas/ProductVariantOptionValue" },
            },
          },
        },
        ProductBundle: {
          type: "object",
          required: [
            "id",
            "name",
            "price",
            "isActive",
            "createdAt",
            "updatedAt",
          ],
          properties: {
            id: { type: "string", description: "Unique identifier" },
            name: { type: "string", description: "Bundle name" },
            description: {
              type: "string",
              nullable: true,
              description: "Bundle description",
            },
            price: {
              type: "number",
              format: "decimal",
              description: "Bundle price",
            },
            isActive: {
              type: "boolean",
              description: "Whether bundle is active",
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            items: {
              type: "array",
              items: { $ref: "#/components/schemas/BundleItem" },
            },
          },
        },
        BundleItem: {
          type: "object",
          required: ["id", "bundleId", "quantity"],
          properties: {
            id: { type: "string", description: "Unique identifier" },
            bundleId: { type: "string", description: "Reference to bundle" },
            quantity: {
              type: "integer",
              description: "Quantity of this item in bundle",
            },
            productMasterId: {
              type: "string",
              nullable: true,
              description: "Reference to product master",
            },
            productVariantId: {
              type: "string",
              nullable: true,
              description: "Reference to product variant",
            },
            productMaster: { $ref: "#/components/schemas/ProductMaster" },
            productVariant: { $ref: "#/components/schemas/ProductVariant" },
          },
        },
        VariantOption: {
          type: "object",
          required: ["id", "name", "createdAt", "updatedAt"],
          properties: {
            id: { type: "string", description: "Unique identifier" },
            name: {
              type: "string",
              description: "Option name (e.g., Color, Size)",
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            values: {
              type: "array",
              items: { $ref: "#/components/schemas/VariantOptionValue" },
            },
          },
        },
        VariantOptionValue: {
          type: "object",
          required: [
            "id",
            "value",
            "variantOptionId",
            "createdAt",
            "updatedAt",
          ],
          properties: {
            id: { type: "string", description: "Unique identifier" },
            value: {
              type: "string",
              description: "Option value (e.g., Red, Large)",
            },
            variantOptionId: {
              type: "string",
              description: "Reference to variant option",
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            variantOption: { $ref: "#/components/schemas/VariantOption" },
          },
        },
        ProductVariantOptionValue: {
          type: "object",
          required: ["id", "productVariantId", "variantOptionValueId"],
          properties: {
            id: { type: "string", description: "Unique identifier" },
            productVariantId: {
              type: "string",
              description: "Reference to product variant",
            },
            variantOptionValueId: {
              type: "string",
              description: "Reference to variant option value",
            },
            productVariant: { $ref: "#/components/schemas/ProductVariant" },
            variantOptionValue: {
              $ref: "#/components/schemas/VariantOptionValue",
            },
          },
        },
        CreateProductMasterDto: {
          type: "object",
          required: ["name"],
          properties: {
            name: {
              type: "string",
              description: "Product name",
              example: "Premium T-Shirt",
            },
            description: {
              type: "string",
              description: "Product description",
              example: "High-quality cotton t-shirt",
            },
            category: {
              type: "string",
              description: "Product category",
              example: "Apparel",
            },
            brand: {
              type: "string",
              description: "Product brand",
              example: "FashionCo",
            },
          },
        },
        CreateProductVariantDto: {
          type: "object",
          required: ["sku", "productMasterId", "price", "stock"],
          properties: {
            sku: {
              type: "string",
              description: "Stock Keeping Unit",
              example: "TSHIRT-RED-M",
            },
            productMasterId: {
              type: "string",
              description: "Reference to product master",
            },
            price: {
              type: "number",
              format: "decimal",
              description: "Variant price",
              example: 24.99,
            },
            stock: {
              type: "integer",
              description: "Initial stock quantity",
              example: 100,
            },
            variantOptions: {
              type: "array",
              items: { type: "string" },
              description: "Array of variant option value IDs",
            },
          },
        },
        CreateProductBundleDto: {
          type: "object",
          required: ["name", "price", "items"],
          properties: {
            name: {
              type: "string",
              description: "Bundle name",
              example: "Summer Outfit",
            },
            description: {
              type: "string",
              description: "Bundle description",
              example: "Complete summer look",
            },
            price: {
              type: "number",
              format: "decimal",
              description: "Bundle price",
              example: 79.99,
            },
            items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  productMasterId: { type: "string", nullable: true },
                  productVariantId: { type: "string", nullable: true },
                  quantity: { type: "integer", example: 1 },
                },
              },
            },
          },
        },
        CreateVariantOptionDto: {
          type: "object",
          required: ["name"],
          properties: {
            name: {
              type: "string",
              description: "Option name",
              example: "Color",
            },
            values: {
              type: "array",
              items: { type: "string" },
              description: "Initial values for this option",
              example: ["Red", "Blue", "Green"],
            },
          },
        },
        BatchCreateVariantsDto: {
          type: "object",
          required: ["variants"],
          properties: {
            variants: {
              type: "array",
              items: {
                type: "object",
                required: ["sku", "price", "stock"],
                properties: {
                  sku: { type: "string", example: "TSHIRT-RED-M" },
                  price: { type: "number", format: "decimal", example: 24.99 },
                  stock: { type: "integer", example: 100 },
                  variantOptions: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
              },
            },
          },
        },
        BundleStockInfo: {
          type: "object",
          properties: {
            bundleId: { type: "string", description: "Bundle identifier" },
            availableStock: {
              type: "integer",
              description: "Number of complete bundles available",
            },
            limitingItems: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  itemId: { type: "string", description: "Item identifier" },
                  itemType: {
                    type: "string",
                    enum: ["product", "variant"],
                    description: "Type of item",
                  },
                  currentStock: {
                    type: "integer",
                    description: "Current stock of this item",
                  },
                  requiredQuantity: {
                    type: "integer",
                    description: "Required quantity for bundle",
                  },
                },
              },
            },
          },
        },
        ApiResponse: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            data: { type: "object" },
            message: { type: "string" },
            errors: {
              type: "array",
              items: { type: "string" },
            },
          },
        },
        PaginatedResponse: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            data: { type: "array", items: { type: "object" } },
            pagination: {
              type: "object",
              properties: {
                page: { type: "integer" },
                limit: { type: "integer" },
                total: { type: "integer" },
                totalPages: { type: "integer" },
              },
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Error message" },
            errors: {
              type: "array",
              items: { type: "string" },
            },
          },
        },
      },
    },
  },
  apis: ["./src/routes/*.ts", "./src/controllers/*.ts"], // Path to the API files
};

export const swaggerSpec = swaggerJSDoc(options);
