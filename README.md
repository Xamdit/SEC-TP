# Product Variant and Bundle Management System

A comprehensive full-stack application built with Angular + TypeScript frontend and Node.js backend, featuring Prisma ORM with SQLite for managing Product Variants and Product Bundles.

## 🚀 Features

### 1. Product Master Management
- **CRUD Operations**: Create, read, update, and delete product masters
- **Product Catalog**: Organize products by categories and brands
- **Variant Support**: Each product master can have multiple variants

### 2. Product Variant System
- **Complex Variants**: Support for multiple variant options (Color, Size, Material, etc.)
- **SKU Management**: Unique SKU generation for each variant
- **Inventory Tracking**: Individual stock levels per variant
- **Price Management**: Variant-specific pricing
- **Batch Operations**: Create multiple variants at once (up to 250+ variants)

### 3. Product Bundle System
- **Flexible Bundling**: Bundle multiple products or variants together
- **Mixed Components**: Bundles can contain both product masters and specific variants
- **Custom Pricing**: Set bundle prices independent of component prices
- **Smart Inventory**: Automatic stock calculation based on component availability
- **Stock Logic**: Bundle availability determined by lowest stock component

### 4. Advanced Inventory Management
- **Real-time Stock**: Live inventory tracking across all products and variants
- **Bundle Stock Calculation**: Intelligent calculation of bundle availability
- **Stock Alerts**: Identify limiting components in bundles
- **Transaction Management**: Proper inventory deduction during sales

## 🏗️ Architecture

### Database Schema Design

The system uses a sophisticated relational database design:

```
ProductMaster (1) ←→ (M) ProductVariant
      ↓                      ↓
VariantOption (1) ←→ (M) VariantOptionValue
      ↓                      ↓
ProductVariantOptionValue (Junction Table)

ProductBundle (1) ←→ (M) BundleItem
BundleItem ←→ ProductMaster | ProductVariant
```

#### Key Tables:

1. **ProductMaster**: Base product information
2. **VariantOption**: Types of variations (Color, Size, etc.)
3. **VariantOptionValue**: Specific values (Red, Large, etc.)
4. **ProductVariant**: Specific product combinations with SKU and inventory
5. **ProductBundle**: Bundle definitions with pricing
6. **BundleItem**: Bundle components linking to products/variants

### API Design

RESTful API with comprehensive endpoints:

#### Product Masters
```
GET    /api/product-masters              # List with pagination
GET    /api/product-masters/:id          # Get by ID with variants
POST   /api/product-masters              # Create new
PUT    /api/product-masters/:id          # Update
DELETE /api/product-masters/:id          # Delete
POST   /api/product-masters/:id/variants/batch # Batch create variants
```

#### Product Variants
```
GET    /api/product-variants             # List with pagination
GET    /api/product-variants/:id         # Get by ID
POST   /api/product-variants             # Create new
PUT    /api/product-variants/:id         # Update
DELETE /api/product-variants/:id         # Delete
GET    /api/product-variants/product/:id # Get by product master
```

#### Product Bundles
```
GET    /api/product-bundles              # List with pagination
GET    /api/product-bundles/:id          # Get by ID with items
POST   /api/product-bundles              # Create new
PUT    /api/product-bundles/:id          # Update
DELETE /api/product-bundles/:id          # Delete
GET    /api/product-bundles/:id/stock    # Get bundle stock info
```

#### Variant Options
```
GET    /api/variant-options              # List all options
GET    /api/variant-options/:id          # Get by ID with values
POST   /api/variant-options              # Create new
PUT    /api/variant-options/:id          # Update
DELETE /api/variant-options/:id          # Delete
POST   /api/variant-options/:id/values   # Add values to option
```

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: SQLite with Prisma ORM
- **Validation**: Zod and Joi for request validation
- **Security**: Helmet for security headers, CORS
- **Development**: ts-node, nodemon for hot reload

### Frontend
- **Framework**: Angular 17+ with TypeScript
- **UI Components**: Angular Material
- **Styling**: SCSS
- **HTTP Client**: Angular HttpClient with RxJS
- **Routing**: Angular Router with lazy loading
- **Architecture**: Standalone components

### Database
- **ORM**: Prisma with SQLite
- **Migration**: Prisma migrate
- **Seeding**: Automated database seeding
- **Schema**: Type-safe database access

## 📁 Project Structure

```
├── backend/                    # Node.js API server
│   ├── src/
│   │   ├── controllers/       # Request handlers
│   │   ├── services/          # Business logic
│   │   ├── routes/            # API routes
│   │   ├── middleware/        # Custom middleware
│   │   └── utils/             # Utilities
│   ├── prisma/
│   │   ├── schema.prisma      # Database schema
│   │   └── seed.ts            # Database seeding
│   └── package.json
├── frontend/                   # Angular application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/    # UI components
│   │   │   ├── services/      # API services
│   │   │   ├── models/        # TypeScript interfaces
│   │   │   └── app.component.ts
│   │   └── index.html
│   └── package.json
├── shared/                     # Shared TypeScript types
│   └── types.ts
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone and setup**:
```bash
cd backend
npm install
```

2. **Initialize database**:
```bash
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
```

3. **Start backend server**:
```bash
npm run dev
# Server runs on http://localhost:3000
```

4. **Setup frontend**:
```bash
cd ../frontend
npm install
```

5. **Start frontend**:
```bash
npm start
# Frontend runs on http://localhost:4200
```

### Development Scripts

#### Backend
```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run start      # Start production server
npm run prisma:studio  # Open Prisma Studio
npm run prisma:seed    # Seed database
```

#### Frontend
```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run unit tests
ng generate component <name>  # Generate new component
```

## 📊 API Examples

### Create Product Master with Variants

**Request**:
```json
POST /api/product-masters
{
  "name": "Premium T-Shirt",
  "description": "High-quality cotton t-shirt",
  "category": "Apparel",
  "brand": "FashionCo"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "cm2e8...",
    "name": "Premium T-Shirt",
    "description": "High-quality cotton t-shirt",
    "category": "Apparel",
    "brand": "FashionCo",
    "createdAt": "2024-10-15T05:51:12.000Z",
    "updatedAt": "2024-10-15T05:51:12.000Z"
  },
  "message": "Product Master created successfully"
}
```

### Batch Create Variants

**Request**:
```json
POST /api/product-masters/{id}/variants/batch
{
  "variants": [
    {
      "sku": "TSHIRT-RED-S",
      "price": 24.99,
      "stock": 100,
      "variantOptions": ["color-red-id", "size-s-id"]
    },
    {
      "sku": "TSHIRT-BLUE-M", 
      "price": 24.99,
      "stock": 150,
      "variantOptions": ["color-blue-id", "size-m-id"]
    }
  ]
}
```

### Create Product Bundle

**Request**:
```json
POST /api/product-bundles
{
  "name": "Summer Outfit",
  "description": "Complete summer look",
  "price": 79.99,
  "items": [
    {
      "productVariantId": "variant-id-1",
      "quantity": 1
    },
    {
      "productMasterId": "product-id-2", 
      "quantity": 2
    }
  ]
}
```

### Get Bundle Stock Information

**Response**:
```json
GET /api/product-bundles/{id}/stock
{
  "success": true,
  "data": {
    "bundleId": "bundle-id",
    "availableStock": 25,
    "limitingItems": [
      {
        "itemId": "variant-id-1",
        "itemType": "variant",
        "currentStock": 50,
        "requiredQuantity": 2
      }
    ]
  }
}
```

## 🔧 Advanced Features

### 1. Complex Stock Management
The system calculates bundle availability by:
- Checking stock of each component (product master or variant)
- For product masters: Summing all active variant stocks
- For variants: Using specific variant stock
- Determining bundle availability by lowest component ratio

### 2. Transaction Management
- Database transactions ensure data consistency
- Batch operations are atomic
- Proper error handling and rollback

### 3. Performance Optimizations
- Paginated API responses
- Efficient database queries with joins
- Indexed foreign keys for fast lookups
- Lazy loading in Angular frontend

### 4. Type Safety
- Shared TypeScript interfaces between frontend and backend
- Prisma generates type-safe database client
- Comprehensive input validation

## 🧪 Sample Data

The system comes with pre-seeded data including:

- **Variant Options**: Color (Red, Blue, Green, Black, White), Size (XS-XXL), Material (Cotton, Polyester, Wool, Silk)
- **Products**: T-Shirts, Hoodies, Gaming Laptop, Gaming Mousepad
- **Variants**: Various combinations of products with different options
- **Bundles**: Gaming Setup (Laptop + Mousepad), Casual Wear (T-Shirt + Hoodie)

## 🔒 Security Features

- **Input Validation**: Comprehensive request validation using Zod
- **Security Headers**: Helmet.js for security headers
- **CORS Configuration**: Proper cross-origin request handling
- **Error Handling**: Structured error responses without sensitive data exposure
- **Type Safety**: TypeScript prevents runtime type errors

## 📈 Scalability Considerations

- **Database Design**: Normalized schema for efficiency
- **API Pagination**: Prevents large data transfers
- **Component-based Frontend**: Reusable and maintainable
- **Service Layer**: Clean separation of concerns
- **Async Operations**: Non-blocking I/O operations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

---

**Built with ❤️ using Angular, Node.js, TypeScript, and Prisma**