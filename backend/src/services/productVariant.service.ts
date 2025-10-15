import { PrismaClient } from "@prisma/client";
import { PaginationOptions, PaginatedResponse } from "./productMaster.service";

export interface UpdateProductVariantDto {
  sku?: string;
  price?: number;
  stock?: number;
  isActive?: boolean;
  variantOptions?: string[];
}

const prisma = new PrismaClient();

export class ProductVariantService {
  async getAll(options: PaginationOptions): Promise<PaginatedResponse<any>> {
    const { page, limit, search } = options;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { sku: { contains: search, mode: "insensitive" } },
        { productMaster: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.productVariant.findMany({
        where,
        skip,
        take: limit,
        include: {
          productMaster: true,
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
        orderBy: { createdAt: "desc" },
      }),
      prisma.productVariant.count({ where }),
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

  async getById(id: string) {
    return await prisma.productVariant.findUnique({
      where: { id },
      include: {
        productMaster: true,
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
    });
  }

  async getByProductId(productId: string) {
    return await prisma.productVariant.findMany({
      where: { productMasterId: productId },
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
      orderBy: { createdAt: "desc" },
    });
  }

  async create(data: any) {
    return await prisma.$transaction(async (tx) => {
      // Create the variant
      const variant = await tx.productVariant.create({
        data: {
          sku: data.sku,
          productMasterId: data.productMasterId,
          price: data.price,
          stock: data.stock,
        },
      });

      // Create variant option relationships
      if (data.variantOptions && data.variantOptions.length > 0) {
        await tx.productVariantOptionValue.createMany({
          data: data.variantOptions.map((optionValueId: string) => ({
            productVariantId: variant.id,
            variantOptionValueId: optionValueId,
          })),
        });
      }

      return await tx.productVariant.findUnique({
        where: { id: variant.id },
        include: {
          productMaster: true,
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
      });
    });
  }

  async update(id: string, data: UpdateProductVariantDto) {
    try {
      return await prisma.$transaction(async (tx) => {
        // Update the variant
        const variant = await tx.productVariant.update({
          where: { id },
          data: {
            ...(data.sku && { sku: data.sku }),
            ...(data.price && { price: data.price }),
            ...(data.stock !== undefined && { stock: data.stock }),
            ...(data.isActive !== undefined && { isActive: data.isActive }),
          },
        });

        // Update variant options if provided
        if (data.variantOptions) {
          // Delete existing relationships
          await tx.productVariantOptionValue.deleteMany({
            where: { productVariantId: id },
          });

          // Create new relationships
          if (data.variantOptions.length > 0) {
            await tx.productVariantOptionValue.createMany({
              data: data.variantOptions.map((optionValueId) => ({
                productVariantId: id,
                variantOptionValueId: optionValueId,
              })),
            });
          }
        }

        return await tx.productVariant.findUnique({
          where: { id },
          include: {
            productMaster: true,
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
        });
      });
    } catch (error: any) {
      if (error.code === "P2025") {
        return null;
      }
      throw error;
    }
  }

  async delete(id: string) {
    try {
      await prisma.productVariant.delete({
        where: { id },
      });
      return true;
    } catch (error: any) {
      if (error.code === "P2025") {
        return false;
      }
      throw error;
    }
  }
}
