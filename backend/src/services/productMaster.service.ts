import { PrismaClient } from "@prisma/client";

// Create types in the backend to avoid path issues
export interface CreateProductMasterDto {
  name: string;
  description?: string;
  category?: string;
  brand?: string;
}

export interface UpdateProductMasterDto {
  name?: string;
  description?: string;
  category?: string;
  brand?: string;
}

export interface CreateProductVariantDto {
  sku: string;
  productMasterId: string;
  price: number;
  stock: number;
  variantOptions: string[];
}

export interface BatchCreateVariantsDto {
  productMasterId: string;
  variants: Omit<CreateProductVariantDto, "productMasterId">[];
}

export interface PaginationOptions {
  page: number;
  limit: number;
  search?: string;
  category?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

const prisma = new PrismaClient();

export class ProductMasterService {
  async getAll(options: PaginationOptions): Promise<PaginatedResponse<any>> {
    const { page, limit, search, category } = options;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (category) {
      where.category = category;
    }

    const [data, total] = await Promise.all([
      prisma.productMaster.findMany({
        where,
        skip,
        take: limit,
        include: {
          variants: {
            take: 5, // Limit variants to avoid large payloads
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.productMaster.count({ where }),
    ]);

    return {
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getById(id: string, includeVariants = false) {
    return await prisma.productMaster.findUnique({
      where: { id },
      include: {
        variants: includeVariants
          ? {
              include: {
                variantOptions: {
                  include: {
                    variantOptionValue: {
                      include: {
                        variantOption: true,
                      },
                    },
                  },
                },
              },
            }
          : false,
      },
    });
  }

  async create(data: CreateProductMasterDto) {
    return await prisma.productMaster.create({
      data,
    });
  }

  async update(id: string, data: UpdateProductMasterDto) {
    try {
      return await prisma.productMaster.update({
        where: { id },
        data,
      });
    } catch (error: any) {
      if (error.code === "P2025") {
        return null; // Record not found
      }
      throw error;
    }
  }

  async delete(id: string) {
    try {
      await prisma.productMaster.delete({
        where: { id },
      });
      return true;
    } catch (error: any) {
      if (error.code === "P2025") {
        return false; // Record not found
      }
      throw error;
    }
  }

  async batchCreateVariants(
    productMasterId: string,
    batchData: BatchCreateVariantsDto
  ) {
    // Verify product master exists
    const productMaster = await prisma.productMaster.findUnique({
      where: { id: productMasterId },
    });

    if (!productMaster) {
      throw new Error("Product Master not found");
    }

    // Use transaction for batch creation
    return await prisma.$transaction(async (tx) => {
      const createdVariants = [];

      for (const variantData of batchData.variants) {
        // Create the variant
        const variant = await tx.productVariant.create({
          data: {
            sku: variantData.sku,
            productMasterId,
            price: variantData.price,
            stock: variantData.stock,
          },
        });

        // Create variant option relationships
        if (
          variantData.variantOptions &&
          variantData.variantOptions.length > 0
        ) {
          await tx.productVariantOptionValue.createMany({
            data: variantData.variantOptions.map((optionValueId) => ({
              productVariantId: variant.id,
              variantOptionValueId: optionValueId,
            })),
          });
        }

        createdVariants.push(variant);
      }

      return createdVariants;
    });
  }
}
