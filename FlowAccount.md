# 🏗️ ระบบจัดการสินค้าและชุดสินค้า (Product Variant & Bundle)
## คู่มือสถาปัตยกรรมและการดำเนินงานขั้นสูง

---

## 🗂️ สารบัญ
- [🔗 ลิงก์ด่วน](#-ลิงก์ด่วน)
- [🏛️ สถาปัตยกรรมระบบ](#️-สถาปัตยกรรมระบบ)
- [⚡ การดำเนินงานขั้นสูง](#-การดำเนินงานขั้นสูง)
  - [📦 การดำเนินการแบบกลุ่ม](#-การดำเนินการแบบกลุ่ม)
  - [🔄 การจัดการ Transaction](#-การจัดการ-transaction)
  - [📊 ตรรกะการจัดการสต็อก](#-ตรรกะการจัดการสต็อก)
- [💡 แนวปฏิบัติที่ดี](#-แนวปฏิบัติที่ดี)

---

## 🔗 ลิงก์ด่วน

### 📋 เครื่องมือสำรวจ Database Schema
```bash
cd backend
yarn dev
```
🌐 **ERD Viewer**: http://localhost:3000/erd-viewer  
📊 ดูโครงสร้างฐานข้อมูลและความสัมพันธ์แบบครบถ้วน

### 🔌 เอกสาร API
🌐 **Swagger UI**: http://localhost:3000/api-docs  
🧪 อินเทอร์เฟซสำหรับทดสอบ API แบบโต้ตอบ

---

## 🏛️ สถาปัตยกรรมระบบ

อิงจากการออกแบบ Prisma schema ที่แข็งแกร่ง ระบบของเราให้บริการ:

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

### 🎯 หลักการออกแบบหลัก
- **โครงสร้างสินค้าที่ยืดหยุ่น**: รองรับหลายตัวแปรต่อสินค้า
- **ระบบชุดสินค้าขั้นสูง**: ผสมผสานสินค้าและตัวแปรได้
- **การจัดการสต็อกที่แข็งแกร่ง**: ติดตามสินค้าคงคลังแบบเรียลไทม์
- **สถาปัตยกรรมที่ขยายได้**: จัดการการดำเนินงานที่ซับซ้อนได้อย่างมีประสิทธิภาพ

---

## ⚡ การดำเนินงานขั้นสูง

### 📦 การดำเนินการแบบกลุ่ม
> **ความท้าทาย**: การสร้างข้อมูลจำนวนมากอย่างมีประสิทธิภาพ (เช่น 250 ตัวแปรในครั้งเดียว)

#### 🎯 ภาพรวมกลยุทธ์
เมื่อสร้างหลายเรคคอร์ด `ProductVariant` สำหรับ `ProductMaster` เดียว ให้ใช้ **Batch Processing** เพื่อประสิทธิภาพสูงสุด ความปลอดภัย และลดภาระฐานข้อมูล

#### 🔧 แนวทางการดำเนินงาน

##### 1. **กลยุทธ์การแบ่งข้อมูล (Data Chunking)**
```typescript
const CHUNK_SIZE = 50; // ประมวลผล 50 เรคคอร์ดต่อครั้ง
const chunks = chunkArray(variantsData, CHUNK_SIZE);

for (const chunk of chunks) {
  await processBatch(chunk);
}
```

##### 2. **การดำเนินการแบบกลุ่มของ Prisma**
```typescript
// ✅ การสร้างแบบกลุ่มที่มีประสิทธิภาพ
await prisma.productVariant.createMany({
  data: variantsArray, // [{ sku, price, productMasterId }, ...]
  skipDuplicates: true, // ป้องกันข้อผิดพลาดคีย์ซ้ำ
});
```

##### 3. **Pipeline การตรวจสอบล่วงหน้า**
```typescript
// ตรวจสอบก่อนการดำเนินการฐานข้อมูล
const validateVariants = (variants) => {
  const skus = new Set();
  return variants.filter(variant => {
    if (skus.has(variant.sku)) return false; // SKU ซ้ำ
    skus.add(variant.sku);
    return true;
  });
};
```

##### 4. **การประมวลผลในพื้นหลัง**
```typescript
// สำหรับชุดข้อมูลขนาดใหญ่ (1000+ เรคคอร์ด)
import { Queue } from 'bullmq';

const variantQueue = new Queue('variant-creation');
await variantQueue.add('create-batch', { 
  variants: chunkedData,
  productMasterId 
});
```

##### 5. **การรายงานผลลัพธ์**
```typescript
interface BatchResult {
  total: number;
  successful: number;
  failed: number;
  errors: Array<{ sku: string; error: string }>;
}
```

#### 📊 ประโยชน์ด้านประสิทธิภาพ
| แนวทาง | เวลา (250 เรคคอร์ด) | การใช้หน่วยความจำ | การจัดการข้อผิดพลาด |
|--------|---------------------|-------------------|-------------------|
| การสร้างทีละรายการ | ~25 วินาที | สูง | แย่ |
| การประมวลผลแบบกลุ่ม | ~3 วินาที | เหมาะสม | ยอดเยี่ยม |

---

### 🔄 การจัดการ Transaction
> **ความท้าทาย**: การหักลบสต็อกแบบอะตอมิกเมื่อขายชุดสินค้า

#### 🎯 คำอธิบายปัญหา
เมื่อขาย `ProductBundle` ที่ประกอบด้วย `BundleItem` หลายรายการ (ซึ่งอาจเป็นทั้ง `ProductMaster` หรือ `ProductVariant`) เราต้องใช้ **Database Transactions** เพื่อให้การหักลบสต็อกเป็นแบบอะตอมิก (สำเร็จทั้งหมดหรือล้มเหลวทั้งหมด)

#### 🔧 กลยุทธ์การดำเนินงาน

##### **ตัวอย่างขั้นตอน Transaction**
```typescript
async function sellBundle(bundleId: string, quantity: number) {
  return await prisma.$transaction(async (tx) => {
    // 1. ดึงข้อมูลชุดสินค้าพร้อมรายการทั้งหมด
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

    if (!bundle) throw new Error('ไม่พบชุดสินค้า');

    // 2. ตรวจสอบความพร้อมของสต็อก
    for (const item of bundle.items) {
      if (item.productVariantId) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.productVariantId },
        });

        if (!variant || variant.stock < item.quantity * quantity) {
          throw new Error(`สต็อกไม่เพียงพอสำหรับ ${variant?.sku}`);
        }
      }
    }

    // 3. หักลบสต็อกแบบอะตอมิก
    for (const item of bundle.items) {
      if (item.productVariantId) {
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

#### 🛡️ การจัดการข้อผิดพลาด
```typescript
try {
  await sellBundle(bundleId, quantity);
} catch (error) {
  if (error.message.includes('สต็อกไม่เพียงพอ')) {
    return { error: 'INSUFFICIENT_STOCK', details: error.message };
  }
  throw error;
}
```

#### 🎁 ประโยชน์ของ Transaction
- **🔒 ความอะตอมิก**: การหักลบสต็อกสำเร็จทั้งหมดหรือไม่สำเร็จเลย
- **🚫 การแข่งขัน (Race Conditions)**: ป้องกันผ่านการล็อกระดับฐานข้อมูล  
- **📊 ความสอดคล้อง**: รักษาความสมบูรณ์ของข้อมูลในการดำเนินงานที่ซับซ้อน
- **🔄 การย้อนกลับ**: กลับสู่สถานะเดิมโดยอัตโนมัติเมื่อล้มเหลว

---

### 📊 ตรรกะการจัดการสต็อก
> **ความท้าทาย**: การคำนวณสต็อกชุดสินค้าแบบเรียลไทม์

#### 🎯 หลักการหลัก
> **สต็อกชุดสินค้า = MIN(สต็อกรายการ ÷ จำนวนที่ต้องการ) สำหรับทุกรายการ**

#### 📋 ตัวอย่างการคำนวณ
**ชุดสินค้า: "Starter Pack"**

| ประเภท | สินค้า | สต็อก | จำนวนที่ต้องการ | หน่วยที่มี |
|--------|--------|-------|-----------------|-----------|
| Variant | เสื้อยืดสีแดง-M (ID:1) | 10 | 1 | 10 |
| Variant | แล็ปท็อปมาตรฐาน (ID:2) | 8 | 2 | **4** |
| Master | อุปกรณ์เสริม (ID:3) | 5 | 1 | 5 |

**→ สต็อกชุดสินค้า = 4 หน่วย** (จำกัดโดยความพร้อมของแล็ปท็อป)

#### 🔧 การดำเนินงาน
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
      // สต็อกตัวแปรโดยตรง
      totalStock = item.productVariant?.stock ?? 0;
    } else if (item.productMasterId) {
      // รวมจากตัวแปรทั้งหมด
      totalStock = item.productMaster?.variants
        .reduce((sum, variant) => sum + variant.stock, 0) ?? 0;
    }
    
    return Math.floor(totalStock / item.quantity);
  });

  return Math.min(...availableUnits);
}
```

#### 🚀 การปรับปรุงประสิทธิภาพ
- **กลยุทธ์ Cache**: เก็บค่าที่คำนวณแล้วในตาราง `bundle_stock_cache`
- **การอัปเดตแบบ Event-Driven**: คำนวณใหม่เมื่อสต็อกตัวแปรเปลี่ยน
- **Multi-Warehouse**: คำนวณต่อสถานที่คลังสินค้า

---

## 💡 แนวปฏิบัติที่ดี

### 🎯 หลักการออกแบบระบบ

| หลักการ | การดำเนินงาน |
|---------|--------------|
| **🔐 ความสมบูรณ์ของข้อมูล** | ใช้ transactions สำหรับการดำเนินงานหลายตาราง |
| **⚡ ประสิทธิภาพ** | ดำเนินการแบบกลุ่มสำหรับข้อมูลจำนวนมาก |
| **🔄 ความสอดคล้อง** | การคำนวณสต็อกแบบ event-driven |
| **🛡️ การจัดการข้อผิดพลาด** | กลยุทธ์การตรวจสอบและการย้อนกลับที่ครอบคลุม |

### 📈 การพิจารณาความสามารถในการขยาย

#### **การปรับปรุงฐานข้อมูล**
- ดัชนีสำหรับ `sku`, `productMasterId`, `bundleId`
- การแบ่งพาร์ติชันสำหรับชุดข้อมูลขนาดใหญ่
- Read replicas สำหรับการสอบถามสต็อก

#### **กลยุทธ์การแคช**
- Redis สำหรับการคำนวณสต็อกชุดสินค้า
- การทำให้ไม่ถูกต้องเมื่อสต็อกอัปเดต
- งานรีเฟรชในพื้นหลัง

#### **การตรวจสอบและการแจ้งเตือน**
- เกณฑ์ระดับสต็อก
- อัตราความล้มเหลวของ transaction
- การติดตามเมตริกประสิทธิภาพ

---

## 🏁 สรุป

สถาปัตยกรรมนี้ให้พื้นฐานที่แข็งแกร่งสำหรับการจัดการตัวแปรสินค้าและชุดสินค้าที่ซับซ้อน ด้วย:

✅ **โครงสร้างสินค้าที่ยืดหยุ่น** - รองรับการผสมผสานตัวแปรใดก็ได้  
✅ **การดำเนินงานแบบอะตอมิก** - ประกันความสอดคล้องของข้อมูล  
✅ **การจัดการสต็อกแบบเรียลไทม์** - การคำนวณความพร้อมที่แม่นยำ  
✅ **ประสิทธิภาพสูง** - ปรับให้เหมาะสำหรับการขยาย  
✅ **ความทนทานต่อข้อผิดพลาด** - การจัดการข้อผิดพลาดที่ครอบคลุม  

**พร้อมสำหรับการใช้งานจริง** 🚀