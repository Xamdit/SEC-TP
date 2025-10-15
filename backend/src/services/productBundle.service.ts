import { PrismaClient } from "@prisma/client";
import { PaginationOptions, PaginatedResponse } from "./productMaster.service";

export interface CreateProductBundleDto {
  name: string;
  description?: string;
  price: number;
  items: {
    productMasterId?: string;
    productVariantId?: string;
    quantity: number;
  }[];
}

export interface UpdateProductBundleDto {
  name?: string;
  description?: string;
  price?: number;
  isActive?: boolean;
  items?: {
    productMasterId?: string;
    productVariantId?: string;
    quantity: number;
  }[];
}

export interface BundleStockInfo {
  bundleId: string;
  availableStock: number;
  limitingItems: {
    itemId: string;
    itemType: "product" | "variant";
    currentStock: number;
    requiredQuantity: number;
  }[];
}

const prisma = new PrismaClient();

export class ProductBundleService {
  async getAll(options: PaginationOptions): Promise<PaginatedResponse<any>> {
    const { page, limit, search } = options;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.productBundle.findMany({
        where,
        skip,
        take: limit,
        include: {
          items: {
            include: {
              productMaster: true,
              productVariant: {
                include: {
                  productMaster: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.productBundle.count({ where }),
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
    return await prisma.productBundle.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            productMaster: true,
            productVariant: {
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
            },
          },
        },
      },
    });
  }

  async create(data: CreateProductBundleDto) {
    return await prisma.$transaction(async (tx) => {
      // Create the bundle
      const bundle = await tx.productBundle.create({
        data: {
          name: data.name,
          description: data.description,
          price: data.price,
        },
      });

      // Create bundle items
      if (data.items && data.items.length > 0) {
        await tx.bundleItem.createMany({
          data: data.items.map((item) => ({
            bundleId: bundle.id,
            quantity: item.quantity,
            productMasterId: item.productMasterId,
            productVariantId: item.productVariantId,
          })),
        });
      }

      return await tx.productBundle.findUnique({
        where: { id: bundle.id },
        include: {
          items: {
            include: {
              productMaster: true,
              productVariant: {
                include: {
                  productMaster: true,
                },
              },
            },
          },
        },
      });
    });
  }

  async update(id: string, data: UpdateProductBundleDto) {
    try {
      return await prisma.$transaction(async (tx) => {
        // Update the bundle
        const bundle = await tx.productBundle.update({
          where: { id },
          data: {
            ...(data.name && { name: data.name }),
            ...(data.description !== undefined && {
              description: data.description,
            }),
            ...(data.price && { price: data.price }),
            ...(data.isActive !== undefined && { isActive: data.isActive }),
          },
        });

        // Update bundle items if provided
        if (data.items) {
          // Delete existing items
          await tx.bundleItem.deleteMany({
            where: { bundleId: id },
          });

          // Create new items
          if (data.items.length > 0) {
            await tx.bundleItem.createMany({
              data: data.items.map((item) => ({
                bundleId: id,
                quantity: item.quantity,
                productMasterId: item.productMasterId,
                productVariantId: item.productVariantId,
              })),
            });
          }
        }

        return await tx.productBundle.findUnique({
          where: { id },
          include: {
            items: {
              include: {
                productMaster: true,
                productVariant: {
                  include: {
                    productMaster: true,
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
      await prisma.productBundle.delete({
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

  async getBundleStock(bundleId: string): Promise<BundleStockInfo | null> {
    const bundle = await prisma.productBundle.findUnique({
      where: { id: bundleId },
      include: {
        items: {
          include: {
            productMaster: true,
            productVariant: true,
          },
        },
      },
    });

    if (!bundle) {
      return null;
    }

    const limitingItems: BundleStockInfo["limitingItems"] = [];
    let minAvailableStock = Infinity;

    for (const item of bundle.items) {
      let currentStock = 0;
      let itemId = "";
      let itemType: "product" | "variant" = "product";

      if (item.productVariant) {
        currentStock = item.productVariant.stock;
        itemId = item.productVariant.id;
        itemType = "variant";
      } else if (item.productMaster) {
        // For product masters, sum up all variant stocks
        const variants = await prisma.productVariant.findMany({
          where: { productMasterId: item.productMaster.id, isActive: true },
        });
        currentStock = variants.reduce(
          (sum, variant) => sum + variant.stock,
          0
        );
        itemId = item.productMaster.id;
        itemType = "product";
      }

      const availableForBundle = Math.floor(currentStock / item.quantity);

      if (availableForBundle < minAvailableStock) {
        minAvailableStock = availableForBundle;
      }

      limitingItems.push({
        itemId,
        itemType,
        currentStock,
        requiredQuantity: item.quantity,
      });
    }

    return {
      bundleId,
      availableStock: minAvailableStock === Infinity ? 0 : minAvailableStock,
      limitingItems: limitingItems.filter(
        (item) =>
          Math.floor(item.currentStock / item.requiredQuantity) ===
          minAvailableStock
      ),
    };
  }
}
