describe("Product Masters Management", () => {
  beforeEach(() => {
    cy.waitForApi();
    cy.clearDatabase();
    cy.visit(`${Cypress.env("frontendUrl")}/`);
  });

  it("should load the product masters page", () => {
    cy.contains("Product Variant and Bundle Management");
    cy.contains("Product Masters");
    cy.get("[data-cy=product-masters-tab]").should("be.visible");
  });

  it("should display empty state when no products exist", () => {
    cy.get("[data-cy=products-container]").should("be.visible");
    cy.contains("No products found").should("be.visible");
  });

  it("should create a new product master", () => {
    // Click add product button
    cy.get("[data-cy=add-product-btn]").click();

    // Fill in the form
    cy.get("[data-cy=product-name-input]").type("Test Product");
    cy.get("[data-cy=product-description-input]").type("Test Description");
    cy.get("[data-cy=product-category-input]").type("Test Category");
    cy.get("[data-cy=product-brand-input]").type("Test Brand");
    cy.get("[data-cy=product-price-input]").clear().type("29.99");

    // Submit the form
    cy.get("[data-cy=save-product-btn]").click();

    // Verify product was created
    cy.contains("Test Product").should("be.visible");
    cy.contains("Test Category").should("be.visible");
    cy.contains("Test Brand").should("be.visible");
    cy.contains("$29.99").should("be.visible");
  });

  it("should edit an existing product", () => {
    // First create a product
    cy.seedDatabase();
    cy.reload();

    // Click edit button on first product
    cy.get("[data-cy=edit-product-btn]").first().click();

    // Update the product
    cy.get("[data-cy=product-name-input]").clear().type("Updated Product Name");
    cy.get("[data-cy=product-price-input]").clear().type("39.99");

    // Save changes
    cy.get("[data-cy=save-product-btn]").click();

    // Verify changes
    cy.contains("Updated Product Name").should("be.visible");
    cy.contains("$39.99").should("be.visible");
  });

  it("should delete a product", () => {
    // First create a product
    cy.seedDatabase();
    cy.reload();

    // Get initial product count
    cy.get("[data-cy=product-card]").then(($cards) => {
      const initialCount = $cards.length;

      // Click delete button on first product
      cy.get("[data-cy=delete-product-btn]").first().click();

      // Confirm deletion
      cy.get("[data-cy=confirm-delete-btn]").click();

      // Verify product was deleted
      cy.get("[data-cy=product-card]").should("have.length", initialCount - 1);
    });
  });

  it("should search products", () => {
    // Create test data
    cy.seedDatabase();
    cy.reload();

    // Search for specific product
    cy.get("[data-cy=search-input]").type("T-Shirt");

    // Verify search results
    cy.contains("Test T-Shirt").should("be.visible");
    cy.contains("Test Laptop").should("not.exist");
  });

  it("should navigate to product details", () => {
    // Create test data
    cy.seedDatabase();
    cy.reload();

    // Click view details button
    cy.get("[data-cy=view-details-btn]").first().click();

    // Verify navigation to details page
    cy.url().should("include", "/products/");
    cy.contains("Product Details").should("be.visible");
  });

  it("should validate required fields", () => {
    // Click add product button
    cy.get("[data-cy=add-product-btn]").click();

    // Try to submit without filling required fields
    cy.get("[data-cy=save-product-btn]").click();

    // Verify validation errors
    cy.contains("Product name is required").should("be.visible");
    cy.contains("Description is required").should("be.visible");
    cy.contains("Category is required").should("be.visible");
  });

  it("should handle price validation", () => {
    // Click add product button
    cy.get("[data-cy=add-product-btn]").click();

    // Fill required fields but invalid price
    cy.get("[data-cy=product-name-input]").type("Test Product");
    cy.get("[data-cy=product-description-input]").type("Test Description");
    cy.get("[data-cy=product-category-input]").type("Test Category");
    cy.get("[data-cy=product-brand-input]").type("Test Brand");
    cy.get("[data-cy=product-price-input]").clear().type("-10");

    // Try to submit
    cy.get("[data-cy=save-product-btn]").click();

    // Verify price validation
    cy.contains("Price must be greater than 0").should("be.visible");
  });
});
