# 🏗️ Product Variant & Bundle Management System
## Architecture & Advanced Operations Guide

---

## 🗂️ Table of Contents
- [🏗️ Product Variant \& Bundle Management System](#️-product-variant--bundle-management-system)
  - [Architecture \& Advanced Operations Guide](#architecture--advanced-operations-guide)
  - [🗂️ Table of Contents](#️-table-of-contents)
  - [🔗 Quick Links](#-quick-links)
    - [📋 Database Schema Explorer](#-database-schema-explorer)
    - [🔌 API Documentation](#-api-documentation)
  - [🏛️ System Architecture](#️-system-architecture)
    - [🎯 Key Design Principles](#-key-design-principles)
  - [⚡ Advanced Operations](#-advanced-operations)
    - [� Batch Operations](#-batch-operations)
      - [🎯 Strategy Overview](#-strategy-overview)
      - [🔧 Implementation Approach](#-implementation-approach)
        - [1. **Data Chunking Strategy**](#1-data-chunking-strategy)
        - [2. **Prisma Batch Operations**](#2-prisma-batch-operations)
        - [3. **Pre-validation Pipeline**](#3-pre-validation-pipeline)
        - [4. **Background Processing**](#4-background-processing)
        - [5. **Result Reporting**](#5-result-reporting)
      - [📊 Performance Benefits](#-performance-benefits)
    - [🔹 Transaction Management](#-transaction-management)
    - [🔹 Stock Logic](#-stock-logic)

---

## 🔗 Quick Links

### 📋 Database Schema Explorer
```bash
cd backend
yarn dev
```
🌐 **ERD Viewer**: http://localhost:3000/erd-viewer  
📊 View complete database schema and relationships

### 🔌 API Documentation
🌐 **Swagger UI**: http://localhost:3000/api-docs  
🧪 Interactive API testing interface

---

## 🏛️ System Architecture

Based on the robust Prisma schema design, our system provides:

```mermaid
graph TB
    A[ProductMaster] --> B[ProductVariant]
    A --> C[BundleItem]
    D[VariantOption] --> E[VariantOptionValue]
    B --> F[ProductVariantOptionValue]
    E --> F
    G[ProductBundle] --> C
    B --> C
```

### 🎯 Key Design Principles
- **Flexible Product Structure**: Support for multiple variants per product
- **Advanced Bundle System**: Mix and match products/variants
- **Robust Stock Management**: Real-time inventory tracking
- **Scalable Architecture**: Handle complex operations efficiently

---

## ⚡ Advanced Operations

### � Batch Operations
> **Challenge**: Creating large volumes of data efficiently (e.g., 250 variants at once)

#### 🎯 Strategy Overview
When creating multiple `ProductVariant` records for a single `ProductMaster`, implement **Batch Processing** for optimal performance, safety, and reduced database load.

#### 🔧 Implementation Approach

##### 1. **Data Chunking Strategy**
```typescript
const CHUNK_SIZE = 50; // Process 50 records at a time
const chunks = chunkArray(variantsData, CHUNK_SIZE);

for (const chunk of chunks) {
  await processBatch(chunk);
}
```

##### 2. **Prisma Batch Operations**
```typescript
// ✅ Efficient batch creation
await prisma.productVariant.createMany({
  data: variantsArray, // [{ sku, price, productMasterId }, ...]
  skipDuplicates: true, // Prevent duplicate key errors
});
```

##### 3. **Pre-validation Pipeline**
```typescript
// Validate before database operations
const validateVariants = (variants) => {
  const skus = new Set();
  return variants.filter(variant => {
    if (skus.has(variant.sku)) return false; // Duplicate SKU
    skus.add(variant.sku);
    return true;
  });
};
```

##### 4. **Background Processing**
```typescript
// For large datasets (1000+ records)
import { Queue } from 'bullmq';

const variantQueue = new Queue('variant-creation');
await variantQueue.add('create-batch', { 
  variants: chunkedData,
  productMasterId 
});
```

##### 5. **Result Reporting**
```typescript
interface BatchResult {
  total: number;
  successful: number;
  failed: number;
  errors: Array<{ sku: string; error: string }>;
}
```

#### 📊 Performance Benefits
| Approach           | Time (250 records) | Memory Usage | Error Handling |
| ------------------ | ------------------ | ------------ | -------------- |
| Individual Creates | ~25s               | High         | Poor           |
| Batch Processing   | ~3s                | Optimized    | Excellent      |

---

### 🔹 Transaction Management

**แนวทางการจัดการ Transaction เมื่อตัดสต็อกสินค้าเมื่อ Bundle ถูกขาย:**

เมื่อมีการขายสินค้าแบบ **Bundle** (`ProductBundle`) ที่ประกอบด้วยสินค้าย่อย (`BundleItem`) ซึ่งอาจเป็นทั้ง `ProductMaster` หรือ `ProductVariant`
ต้องใช้ **Database Transaction** เพื่อให้การตัดสต็อกเกิดขึ้นครบทุกชิ้นแบบ Atomic (สำเร็จทั้งหมดหรือไม่สำเร็จเลย)

**ลำดับการทำงานตัวอย่าง (ด้วย Prisma):**

```ts
await prisma.$transaction(async (tx) => {
  const bundle = await tx.productBundle.findUnique({
    where: { id: bundleId },
    include: { items: true },
  });

  for (const item of bundle.items) {
    if (item.productVariantId) {
      const variant = await tx.productVariant.findUnique({
        where: { id: item.productVariantId },
      });

      if (!variant || variant.stock < item.quantity) {
        throw new Error("Stock not enough");
      }

      await tx.productVariant.update({
        where: { id: item.productVariantId },
        data: { stock: { decrement: item.quantity } },
      });
    }
  }
});
```

**ผลลัพธ์:**

* ถ้าสต็อกของสินค้าย่อยไม่พอ → ระบบจะ `throw error` และ `rollback` การเปลี่ยนแปลงทั้งหมด
* ทำให้ไม่มีเคส “ตัดสต็อกครึ่งทาง” เกิดขึ้น

---

### � Transaction Management
> **Challenge**: Atomic stock deduction when bundles are sold

#### 🎯 Problem Statement
When selling a `ProductBundle` containing multiple `BundleItem` (which can be either `ProductMaster` or `ProductVariant`), we need **Database Transactions** to ensure atomic stock deduction (all succeed or all fail).

#### 🔧 Implementation Strategy

##### **Transaction Flow Example**
```typescript
async function sellBundle(bundleId: string, quantity: number) {
  return await prisma.$transaction(async (tx) => {
    const bundle = await tx.productBundle.findUnique({
      where: { id: bundleId },
      include: { 
        items: { 
          include: { 
            productVariant: true,
            productMaster: { include: { variants: true } }
          }
        }
      },
    });

    if (!bundle) throw new Error('Bundle not found');

    // Validate & deduct stock for each item
    for (const item of bundle.items) {
      if (item.productVariantId) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.productVariantId },
        });

        if (!variant || variant.stock < item.quantity * quantity) {
          throw new Error(`Stock not enough for ${variant?.sku}`);
        }

        await tx.productVariant.update({
          where: { id: item.productVariantId },
          data: { stock: { decrement: item.quantity * quantity } },
        });
      }
    }

    return { success: true, bundleId, quantity };
  });
}
```

#### 🎁 Transaction Benefits
- **🔒 Atomicity**: All or nothing approach
- **🚫 Race Conditions**: Database-level locking
- **🔄 Rollback**: Automatic on any failure

---

### 📊 Stock Logic
> **Challenge**: Real-time bundle stock calculation

#### 🎯 Core Principle
> **Bundle Stock = MIN(item_stock ÷ required_quantity) for all items**

#### 📋 Calculation Example
**Bundle: "Starter Pack"**

| Type    | Product                | Stock | Required | Available Units |
| ------- | ---------------------- | ----- | -------- | --------------- |
| Variant | T-Shirt Red-M (ID:1)   | 10    | 1        | 10              |
| Variant | Laptop Standard (ID:2) | 8     | 2        | **4**           |
| Master  | Accessories (ID:3)     | 5     | 1        | 5               |

**→ Bundle Stock = 4 units** (limited by Laptop availability)

#### 🔧 Implementation
```typescript
async function calculateBundleStock(bundleId: string) {
  const bundle = await prisma.productBundle.findUnique({
    where: { id: bundleId },
    include: {
      items: {
        include: { 
          productVariant: true, 
          productMaster: { include: { variants: true } }
        },
      },
    },
  });

  const availableUnits = bundle.items.map((item) => {
    let totalStock = 0;
    
    if (item.productVariantId) {
      // Direct variant stock
      totalStock = item.productVariant?.stock ?? 0;
    } else if (item.productMasterId) {
      // Aggregate from all variants
      totalStock = item.productMaster?.variants
        .reduce((sum, variant) => sum + variant.stock, 0) ?? 0;
    }
    
    return Math.floor(totalStock / item.quantity);
  });

  return Math.min(...availableUnits);
}
```

#### 🚀 Performance Optimizations
- **Cache Strategy**: Store calculated values in `bundle_stock_cache` table
- **Event-Driven Updates**: Recalculate when variant stock changes
- **Multi-Warehouse**: Calculate per warehouse location

---

## 💡 Best Practices

### 🎯 System Design Principles

| Principle            | Implementation                                   |
| -------------------- | ------------------------------------------------ |
| **🔐 Data Integrity** | Use transactions for multi-table operations      |
| **⚡ Performance**    | Implement batch operations for bulk data         |
| **🔄 Consistency**    | Event-driven stock recalculation                 |
| **🛡️ Error Handling** | Comprehensive validation and rollback strategies |

### 📈 Scalability Considerations

#### **Database Optimization**
- Index on `sku`, `productMasterId`, `bundleId`
- Partitioning for large datasets
- Read replicas for stock queries

#### **Caching Strategy**
- Redis for bundle stock calculations
- Invalidation on stock updates
- Background refresh jobs

#### **Monitoring & Alerts**
- Stock level thresholds
- Transaction failure rates
- Performance metrics tracking

---

## 🏁 Summary

This architecture provides a robust foundation for complex product variant and bundle management with:

✅ **Flexible Product Structure** - Support any combination of variants  
✅ **Atomic Operations** - Guaranteed data consistency  
✅ **Real-time Stock Management** - Accurate availability calculations  
✅ **High Performance** - Optimized for scale  
✅ **Error Resilience** - Comprehensive error handling  

**Ready for Production** 🚀
