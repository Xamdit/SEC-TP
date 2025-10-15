# Cypress E2E Testing Project

This directory contains comprehensive end-to-end tests for the Product Variant and Bundle Management System.

## Overview

The test suite covers all major functionality of the application including:
- Product Masters CRUD operations
- Product Variants management with options
- Product Bundles creation and management
- Product Detail page functionality
- Integration testing across components
- Data consistency and validation

## Test Structure

```
cypress-tests/
├── cypress/
│   ├── e2e/                    # Test specifications
│   │   ├── product-masters.cy.ts
│   │   ├── product-variants.cy.ts
│   │   ├── product-bundles.cy.ts
│   │   ├── product-detail.cy.ts
│   │   └── integration.cy.ts
│   ├── fixtures/               # Test data
│   │   └── test-data.json
│   └── support/                # Support files
│       ├── e2e.ts
│       └── commands.ts
├── cypress.config.ts           # Cypress configuration
├── package.json               # Dependencies and scripts
└── tsconfig.json              # TypeScript configuration
```

## Test Scenarios Covered

### Product Masters Management
- Loading product masters page
- Creating new products with validation
- Editing existing products
- Deleting products with confirmation
- Search functionality
- Input validation and error handling

### Product Variants Management
- Loading variants page
- Creating variants with options
- Editing variant details
- Deleting variants
- Filtering variants by product
- Search functionality
- SKU uniqueness validation

### Product Bundles Management
- Creating bundles with multiple items
- Editing bundle details
- Managing bundle items
- Stock calculation validation
- Bundle deletion
- Search functionality

### Product Detail Page
- Navigation to product details
- Displaying product information
- Adding/editing variants from detail page
- Managing "Add First Variant" scenario
- Variant options display
- Stock status indicators

### Integration Tests
- Complete product workflow (create product → add variants → create bundle)
- Cross-tab data consistency
- API error handling
- Bulk operations
- Real-time stock calculations

## Custom Cypress Commands

The test suite includes custom commands for common operations:

- `cy.waitForApi()` - Wait for backend API to be ready
- `cy.clearDatabase()` - Clear all test data from database
- `cy.seedDatabase()` - Populate database with test data
- `cy.login()` - Authentication (placeholder for future use)

## Test Data

Test data is managed through fixtures and includes:
- Sample product masters (T-Shirt, Laptop, Shoes)
- Variant options (colors, sizes)
- Product variants with different combinations
- Product bundles with multiple items

## Prerequisites

1. Backend server running on `http://localhost:3000`
2. Frontend application running on `http://localhost:4201`
3. Node.js and npm installed

## Running Tests

### Install Dependencies
```bash
cd cypress-tests
npm install
```

### Run Tests (Headless)
```bash
npm run test:run
```

### Open Cypress Dashboard (Interactive)
```bash
npm run test:open
```

### Run from Root Directory
```bash
./result.sh
```

## Configuration

The tests are configured to:
- Run against `http://localhost:4201` (frontend)
- Make API calls to `http://localhost:3000/api` (backend)
- Use viewport size 1280x720
- Wait up to 10 seconds for commands
- Clear database before each test

## Data Attributes

Tests use `data-cy` attributes for element selection. Make sure frontend components include these attributes:
- `data-cy="add-product-btn"`
- `data-cy="product-name-input"`
- `data-cy="save-product-btn"`
- etc.

## Troubleshooting

1. **Tests failing to start**: Ensure both frontend and backend servers are running
2. **API timeouts**: Check backend server health at `http://localhost:3000/health`
3. **Element not found**: Verify `data-cy` attributes exist in frontend components
4. **Database issues**: Tests automatically clear/seed data, but manual cleanup may be needed

## Adding New Tests

1. Create new test file in `cypress/e2e/`
2. Follow existing patterns for test structure
3. Use custom commands for common operations
4. Add new test data to `fixtures/test-data.json` if needed
5. Update this README with new test scenarios