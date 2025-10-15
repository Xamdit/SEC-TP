import { PrismaClient } from "@prisma/client";

export interface CreateVariantOptionDto {
  name: string;
  values?: string[];
}

export interface UpdateVariantOptionDto {
  name?: string;
}

const prisma = new PrismaClient();

export class VariantOptionService {
  async getAll() {
    return await prisma.variantOption.findMany({
      include: {
        values: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async getById(id: string) {
    return await prisma.variantOption.findUnique({
      where: { id },
      include: {
        values: true,
      },
    });
  }

  async create(data: CreateVariantOptionDto) {
    return await prisma.$transaction(async (tx) => {
      // Create the variant option
      const variantOption = await tx.variantOption.create({
        data: {
          name: data.name,
        },
      });

      // Create values if provided
      if (data.values && data.values.length > 0) {
        await tx.variantOptionValue.createMany({
          data: data.values.map((value) => ({
            value,
            variantOptionId: variantOption.id,
          })),
        });
      }

      return await tx.variantOption.findUnique({
        where: { id: variantOption.id },
        include: {
          values: true,
        },
      });
    });
  }

  async update(id: string, data: UpdateVariantOptionDto) {
    try {
      return await prisma.variantOption.update({
        where: { id },
        data,
        include: {
          values: true,
        },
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
      await prisma.variantOption.delete({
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

  async addValues(id: string, values: string[]) {
    try {
      await prisma.variantOptionValue.createMany({
        data: values.map((value) => ({
          value,
          variantOptionId: id,
        })),
      });

      return await prisma.variantOption.findUnique({
        where: { id },
        include: {
          values: true,
        },
      });
    } catch (error: any) {
      if (error.code === "P2025") {
        return null;
      }
      throw error;
    }
  }
}
