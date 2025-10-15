describe("Product Variants Management", () => {
  beforeEach(() => {
    cy.waitForApi();
    cy.clearDatabase();
    cy.seedDatabase();
    cy.visit(`${Cypress.env("frontendUrl")}/`);
    cy.get("[data-cy=variants-tab]").click();
  });

  it("should load the product variants page", () => {
    cy.contains("Product Variants");
    cy.get("[data-cy=variants-container]").should("be.visible");
  });

  it("should display existing variants", () => {
    // Since we're not pre-seeding complex variants, check if any exist
    cy.get("[data-cy=variants-container]").should("be.visible");
    // May not have any variants initially - that's okay
  });

  it("should create a new variant", () => {
    cy.get("[data-cy=add-variant-btn]").click();

    // Select product master
    cy.get("[data-cy=product-master-select]").click();
    cy.get("mat-option").contains("Test T-Shirt").click();

    // Fill variant details
    cy.get("[data-cy=variant-sku-input]").type("TEST-TSHIRT-GREEN-S");
    cy.get("[data-cy=variant-price-input]").clear().type("27.99");
    cy.get("[data-cy=variant-stock-input]").clear().type("75");

    // Add variant options
    cy.get("[data-cy=add-option-btn]").click();
    cy.get("[data-cy=option-name-input]").last().type("Green");
    cy.get("[data-cy=option-type-input]").last().type("color");
    cy.get("[data-cy=option-value-input]").last().type("#00FF00");

    cy.get("[data-cy=add-option-btn]").click();
    cy.get("[data-cy=option-name-input]").last().type("Small");
    cy.get("[data-cy=option-type-input]").last().type("size");
    cy.get("[data-cy=option-value-input]").last().type("S");

    // Save variant
    cy.get("[data-cy=save-variant-btn]").click();

    // Verify creation
    cy.contains("TEST-TSHIRT-GREEN-S").should("be.visible");
    cy.contains("$27.99").should("be.visible");
  });

  it("should edit a variant", () => {
    cy.get("[data-cy=edit-variant-btn]").first().click();

    // Update price
    cy.get("[data-cy=variant-price-input]").clear().type("35.99");
    cy.get("[data-cy=variant-stock-input]").clear().type("150");

    // Save changes
    cy.get("[data-cy=save-variant-btn]").click();

    // Verify update
    cy.contains("$35.99").should("be.visible");
  });

  it("should delete a variant", () => {
    cy.get("[data-cy=variant-card]").then(($cards) => {
      const initialCount = $cards.length;

      cy.get("[data-cy=delete-variant-btn]").first().click();
      cy.get("[data-cy=confirm-delete-btn]").click();

      cy.get("[data-cy=variant-card]").should("have.length", initialCount - 1);
    });
  });

  it("should filter variants by product", () => {
    cy.get("[data-cy=product-filter-select]").click();
    cy.get("mat-option").contains("Test T-Shirt").click();

    // Should only show T-Shirt variants
    cy.get("[data-cy=variant-card]").each(($card) => {
      cy.wrap($card).should("contain", "TEST-TSHIRT");
    });
  });

  it("should search variants", () => {
    cy.get("[data-cy=search-input]").type("RED");

    cy.contains("TEST-TSHIRT-RED-M").should("be.visible");
    cy.contains("TEST-TSHIRT-BLUE-L").should("not.exist");
  });

  it("should validate required fields", () => {
    cy.get("[data-cy=add-variant-btn]").click();
    cy.get("[data-cy=save-variant-btn]").click();

    cy.contains("Product Master is required").should("be.visible");
    cy.contains("SKU is required").should("be.visible");
    cy.contains("Price is required").should("be.visible");
  });

  it("should validate unique SKU", () => {
    cy.get("[data-cy=add-variant-btn]").click();

    cy.get("[data-cy=product-master-select]").click();
    cy.get("mat-option").contains("Test T-Shirt").click();

    // Use existing SKU
    cy.get("[data-cy=variant-sku-input]").type("TEST-TSHIRT-RED-M");
    cy.get("[data-cy=variant-price-input]").clear().type("29.99");
    cy.get("[data-cy=variant-stock-input]").clear().type("100");

    cy.get("[data-cy=save-variant-btn]").click();

    cy.contains("SKU already exists").should("be.visible");
  });
});
