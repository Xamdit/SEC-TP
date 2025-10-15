describe("Product Detail Page", () => {
  beforeEach(() => {
    cy.waitForApi();
    cy.clearDatabase();
    cy.seedDatabase();
    cy.visit(`${Cypress.env("frontendUrl")}/`);
  });

  it("should navigate to product detail page", () => {
    cy.get("[data-cy=view-details-btn]").first().click();

    cy.url().should("include", "/products/");
    cy.contains("Product Details").should("be.visible");
  });

  it("should display product information", () => {
    cy.get("[data-cy=view-details-btn]").first().click();

    // Should show product master details
    cy.get("[data-cy=product-name]").should("be.visible");
    cy.get("[data-cy=product-description]").should("be.visible");
    cy.get("[data-cy=product-category]").should("be.visible");
    cy.get("[data-cy=product-brand]").should("be.visible");
    cy.get("[data-cy=product-price]").should("be.visible");
  });

  it("should display product variants", () => {
    cy.get("[data-cy=view-details-btn]").first().click();

    // Should show variants section
    cy.contains("Product Variants").should("be.visible");
    cy.get("[data-cy=variant-card]").should("have.length.at.least", 1);
  });

  it("should edit product from detail page", () => {
    cy.get("[data-cy=view-details-btn]").first().click();

    cy.get("[data-cy=edit-product-btn]").click();

    // Should open edit dialog
    cy.get("[data-cy=product-name-input]").should("be.visible");
    cy.get("[data-cy=product-name-input]").clear().type("Updated Product Name");

    cy.get("[data-cy=save-product-btn]").click();

    // Should update the display
    cy.contains("Updated Product Name").should("be.visible");
  });

  it("should add variant from detail page", () => {
    cy.get("[data-cy=view-details-btn]").first().click();

    // Count existing variants
    cy.get("[data-cy=variant-card]").then(($cards) => {
      const initialCount = $cards.length;

      cy.get("[data-cy=add-variant-btn]").click();

      // Should open variant dialog with product pre-selected
      cy.get("[data-cy=variant-sku-input]").type("NEW-VARIANT-SKU");
      cy.get("[data-cy=variant-price-input]").clear().type("45.99");
      cy.get("[data-cy=variant-stock-input]").clear().type("50");

      // Add variant options
      cy.get("[data-cy=add-option-btn]").click();
      cy.get("[data-cy=option-name-input]").last().type("Purple");
      cy.get("[data-cy=option-type-input]").last().type("color");
      cy.get("[data-cy=option-value-input]").last().type("#800080");

      cy.get("[data-cy=save-variant-btn]").click();

      // Should show new variant
      cy.get("[data-cy=variant-card]").should("have.length", initialCount + 1);
      cy.contains("NEW-VARIANT-SKU").should("be.visible");
    });
  });

  it("should add first variant when no variants exist", () => {
    // First create a product with no variants
    cy.get("[data-cy=add-product-btn]").click();
    cy.get("[data-cy=product-name-input]").type("No Variants Product");
    cy.get("[data-cy=product-description-input]").type(
      "Product without variants"
    );
    cy.get("[data-cy=product-category-input]").type("Test Category");
    cy.get("[data-cy=product-brand-input]").type("Test Brand");
    cy.get("[data-cy=product-price-input]").clear().type("19.99");
    cy.get("[data-cy=save-product-btn]").click();

    // Navigate to the new product
    cy.contains("No Variants Product")
      .parents("[data-cy=product-card]")
      .find("[data-cy=view-details-btn]")
      .click();

    // Should show "Add First Variant" option
    cy.get("[data-cy=add-first-variant-btn]").should("be.visible");
    cy.get("[data-cy=add-first-variant-btn]").click();

    // Should open variant dialog
    cy.get("[data-cy=variant-sku-input]").type("FIRST-VARIANT");
    cy.get("[data-cy=variant-price-input]").clear().type("19.99");
    cy.get("[data-cy=variant-stock-input]").clear().type("100");

    cy.get("[data-cy=save-variant-btn]").click();

    // Should show the new variant
    cy.contains("FIRST-VARIANT").should("be.visible");
    cy.get("[data-cy=add-first-variant-btn]").should("not.exist");
    cy.get("[data-cy=add-variant-btn]").should("be.visible");
  });

  it("should edit variant from detail page", () => {
    cy.get("[data-cy=view-details-btn]").first().click();

    // Edit first variant
    cy.get("[data-cy=edit-variant-btn]").first().click();

    cy.get("[data-cy=variant-price-input]").clear().type("33.99");
    cy.get("[data-cy=save-variant-btn]").click();

    // Should update variant display
    cy.contains("$33.99").should("be.visible");
  });

  it("should delete variant from detail page", () => {
    cy.get("[data-cy=view-details-btn]").first().click();

    cy.get("[data-cy=variant-card]").then(($cards) => {
      const initialCount = $cards.length;

      cy.get("[data-cy=delete-variant-btn]").first().click();
      cy.get("[data-cy=confirm-delete-btn]").click();

      if (initialCount > 1) {
        cy.get("[data-cy=variant-card]").should(
          "have.length",
          initialCount - 1
        );
      } else {
        // If it was the last variant, should show "Add First Variant" again
        cy.get("[data-cy=add-first-variant-btn]").should("be.visible");
      }
    });
  });

  it("should navigate back to products list", () => {
    cy.get("[data-cy=view-details-btn]").first().click();

    cy.get("[data-cy=back-to-list-btn]").click();

    cy.url().should("eq", Cypress.config().baseUrl + "/");
    cy.contains("Product Masters").should("be.visible");
  });

  it("should handle product not found", () => {
    cy.visit("/products/999999");

    cy.contains("Product not found").should("be.visible");
    cy.get("[data-cy=back-to-list-btn]").should("be.visible");
  });

  it("should display variant options correctly", () => {
    cy.get("[data-cy=view-details-btn]").first().click();

    // Should show variant options for each variant
    cy.get("[data-cy=variant-card]")
      .first()
      .within(() => {
        cy.get("[data-cy=variant-options]").should("be.visible");
        cy.contains("color").should("be.visible");
        cy.contains("size").should("be.visible");
      });
  });

  it("should show stock status correctly", () => {
    cy.get("[data-cy=view-details-btn]").first().click();

    cy.get("[data-cy=variant-card]").each(($card) => {
      cy.wrap($card).within(() => {
        cy.get("[data-cy=stock-status]").should("be.visible");
        cy.get("[data-cy=stock-status]").should("contain.text", "In Stock");
      });
    });
  });
});
