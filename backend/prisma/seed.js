"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log("🌱 Starting database seeding...");
    // Create Variant Options
    const colorOption = await prisma.variantOption.create({
        data: {
            name: "Color",
        },
    });
    const sizeOption = await prisma.variantOption.create({
        data: {
            name: "Size",
        },
    });
    const materialOption = await prisma.variantOption.create({
        data: {
            name: "Material",
        },
    });
    // Create Variant Option Values
    const colorValues = await prisma.variantOptionValue.createMany({
        data: [
            { value: "Red", variantOptionId: colorOption.id },
            { value: "Blue", variantOptionId: colorOption.id },
            { value: "Green", variantOptionId: colorOption.id },
            { value: "Black", variantOptionId: colorOption.id },
            { value: "White", variantOptionId: colorOption.id },
        ],
    });
    const sizeValues = await prisma.variantOptionValue.createMany({
        data: [
            { value: "XS", variantOptionId: sizeOption.id },
            { value: "S", variantOptionId: sizeOption.id },
            { value: "M", variantOptionId: sizeOption.id },
            { value: "L", variantOptionId: sizeOption.id },
            { value: "XL", variantOptionId: sizeOption.id },
            { value: "XXL", variantOptionId: sizeOption.id },
        ],
    });
    const materialValues = await prisma.variantOptionValue.createMany({
        data: [
            { value: "Cotton", variantOptionId: materialOption.id },
            { value: "Polyester", variantOptionId: materialOption.id },
            { value: "Wool", variantOptionId: materialOption.id },
            { value: "Silk", variantOptionId: materialOption.id },
        ],
    });
    // Create Product Masters
    const tshirtMaster = await prisma.productMaster.create({
        data: {
            name: "Classic T-Shirt",
            description: "Comfortable everyday t-shirt",
            category: "Apparel",
            brand: "BasicWear",
        },
    });
    const hoodieMaster = await prisma.productMaster.create({
        data: {
            name: "Casual Hoodie",
            description: "Warm and cozy hoodie for casual wear",
            category: "Apparel",
            brand: "ComfortWear",
        },
    });
    const laptopMaster = await prisma.productMaster.create({
        data: {
            name: "Gaming Laptop",
            description: "High-performance laptop for gaming and work",
            category: "Electronics",
            brand: "TechPro",
        },
    });
    const mousepadMaster = await prisma.productMaster.create({
        data: {
            name: "Gaming Mousepad",
            description: "Large precision mousepad for gaming",
            category: "Electronics",
            brand: "TechPro",
        },
    });
    // Get option values for creating variants
    const redColor = await prisma.variantOptionValue.findFirst({
        where: { value: "Red", variantOptionId: colorOption.id },
    });
    const blueColor = await prisma.variantOptionValue.findFirst({
        where: { value: "Blue", variantOptionId: colorOption.id },
    });
    const blackColor = await prisma.variantOptionValue.findFirst({
        where: { value: "Black", variantOptionId: colorOption.id },
    });
    const sizeS = await prisma.variantOptionValue.findFirst({
        where: { value: "S", variantOptionId: sizeOption.id },
    });
    const sizeM = await prisma.variantOptionValue.findFirst({
        where: { value: "M", variantOptionId: sizeOption.id },
    });
    const sizeL = await prisma.variantOptionValue.findFirst({
        where: { value: "L", variantOptionId: sizeOption.id },
    });
    const cotton = await prisma.variantOptionValue.findFirst({
        where: { value: "Cotton", variantOptionId: materialOption.id },
    });
    // Create Product Variants for T-Shirt
    const redTshirtS = await prisma.productVariant.create({
        data: {
            sku: "TSHIRT-RED-S",
            productMasterId: tshirtMaster.id,
            price: 19.99,
            stock: 50,
        },
    });
    const blueTshirtM = await prisma.productVariant.create({
        data: {
            sku: "TSHIRT-BLUE-M",
            productMasterId: tshirtMaster.id,
            price: 19.99,
            stock: 30,
        },
    });
    const blackHoodieL = await prisma.productVariant.create({
        data: {
            sku: "HOODIE-BLACK-L",
            productMasterId: hoodieMaster.id,
            price: 49.99,
            stock: 25,
        },
    });
    // Create laptop variant (no size/color variations)
    const gamingLaptop = await prisma.productVariant.create({
        data: {
            sku: "LAPTOP-GAMING-001",
            productMasterId: laptopMaster.id,
            price: 1299.99,
            stock: 10,
        },
    });
    // Create mousepad variant
    const blackMousepad = await prisma.productVariant.create({
        data: {
            sku: "MOUSEPAD-BLACK-001",
            productMasterId: mousepadMaster.id,
            price: 29.99,
            stock: 100,
        },
    });
    // Create variant option relationships
    if (redColor && sizeS && cotton) {
        await prisma.productVariantOptionValue.createMany({
            data: [
                { productVariantId: redTshirtS.id, variantOptionValueId: redColor.id },
                { productVariantId: redTshirtS.id, variantOptionValueId: sizeS.id },
                { productVariantId: redTshirtS.id, variantOptionValueId: cotton.id },
            ],
        });
    }
    if (blueColor && sizeM && cotton) {
        await prisma.productVariantOptionValue.createMany({
            data: [
                {
                    productVariantId: blueTshirtM.id,
                    variantOptionValueId: blueColor.id,
                },
                { productVariantId: blueTshirtM.id, variantOptionValueId: sizeM.id },
                { productVariantId: blueTshirtM.id, variantOptionValueId: cotton.id },
            ],
        });
    }
    if (blackColor && sizeL && cotton) {
        await prisma.productVariantOptionValue.createMany({
            data: [
                {
                    productVariantId: blackHoodieL.id,
                    variantOptionValueId: blackColor.id,
                },
                { productVariantId: blackHoodieL.id, variantOptionValueId: sizeL.id },
                { productVariantId: blackHoodieL.id, variantOptionValueId: cotton.id },
            ],
        });
    }
    if (blackColor) {
        await prisma.productVariantOptionValue.create({
            data: {
                productVariantId: blackMousepad.id,
                variantOptionValueId: blackColor.id,
            },
        });
    }
    // Create Product Bundles
    const gamingBundle = await prisma.productBundle.create({
        data: {
            name: "Complete Gaming Setup",
            description: "Everything you need for gaming",
            price: 1299.99,
        },
    });
    const casualWearBundle = await prisma.productBundle.create({
        data: {
            name: "Casual Wear Combo",
            description: "Perfect casual outfit",
            price: 59.99,
        },
    });
    // Create Bundle Items
    await prisma.bundleItem.createMany({
        data: [
            // Gaming Bundle
            {
                bundleId: gamingBundle.id,
                productVariantId: gamingLaptop.id,
                quantity: 1,
            },
            {
                bundleId: gamingBundle.id,
                productVariantId: blackMousepad.id,
                quantity: 1,
            },
            // Casual Wear Bundle
            {
                bundleId: casualWearBundle.id,
                productVariantId: blueTshirtM.id,
                quantity: 1,
            },
            {
                bundleId: casualWearBundle.id,
                productVariantId: blackHoodieL.id,
                quantity: 1,
            },
        ],
    });
    console.log("✅ Database seeding completed successfully!");
    console.log("\n📊 Created:");
    console.log("- 3 Variant Options (Color, Size, Material)");
    console.log("- 15 Variant Option Values");
    console.log("- 4 Product Masters");
    console.log("- 5 Product Variants");
    console.log("- 2 Product Bundles");
    console.log("- 4 Bundle Items");
}
main()
    .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map