// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

/**
 * Wait for API to be ready
 */
/**
 * Wait for API to be ready
 */
Cypress.Commands.add("waitForApi", () => {
  cy.request({
    url: `${Cypress.env("backendUrl")}/health`,
    failOnStatusCode: false,
    timeout: 30000,
  }).then((response) => {
    if (response.status !== 200) {
      cy.wait(1000);
      cy.waitForApi();
    }
  });
});

/**
 * Clear all test data from database
 */
Cypress.Commands.add("clearDatabase", () => {
  // Clear data in reverse order due to foreign key constraints

  // 1. Clear product bundles first
  cy.request({
    method: "GET",
    url: `${Cypress.env("apiUrl")}/api/product-bundles`,
    failOnStatusCode: false,
  }).then((response) => {
    if (
      response.status === 200 &&
      response.body.data &&
      response.body.data.length > 0
    ) {
      response.body.data.forEach((bundle: any) => {
        cy.request({
          method: "DELETE",
          url: `${Cypress.env("apiUrl")}/api/product-bundles/${bundle.id}`,
          failOnStatusCode: false,
        });
      });
    }
  });

  // Wait a bit then clear product variants
  cy.wait(500);
  cy.request({
    method: "GET",
    url: `${Cypress.env("apiUrl")}/api/product-variants`,
    failOnStatusCode: false,
  }).then((response) => {
    if (
      response.status === 200 &&
      response.body.data &&
      response.body.data.length > 0
    ) {
      response.body.data.forEach((variant: any) => {
        cy.request({
          method: "DELETE",
          url: `${Cypress.env("apiUrl")}/api/product-variants/${variant.id}`,
          failOnStatusCode: false,
        });
      });
    }
  });

  // Wait a bit then clear variant options
  cy.wait(500);
  cy.request({
    method: "GET",
    url: `${Cypress.env("apiUrl")}/api/variant-options`,
    failOnStatusCode: false,
  }).then((response) => {
    if (
      response.status === 200 &&
      response.body.data &&
      response.body.data.length > 0
    ) {
      response.body.data.forEach((option: any) => {
        cy.request({
          method: "DELETE",
          url: `${Cypress.env("apiUrl")}/api/variant-options/${option.id}`,
          failOnStatusCode: false,
        });
      });
    }
  });

  // Wait a bit then clear product masters last
  cy.wait(500);
  cy.request({
    method: "GET",
    url: `${Cypress.env("apiUrl")}/api/product-masters`,
    failOnStatusCode: false,
  }).then((response) => {
    if (
      response.status === 200 &&
      response.body.data &&
      response.body.data.length > 0
    ) {
      response.body.data.forEach((product: any) => {
        cy.request({
          method: "DELETE",
          url: `${Cypress.env("apiUrl")}/api/product-masters/${product.id}`,
          failOnStatusCode: false,
        });
      });
    }
  });
});

/**
 * Seed database with test data
 */
Cypress.Commands.add("seedDatabase", () => {
  // First clear existing data
  cy.clearDatabase();

  // Wait for cleanup to complete
  cy.wait(1000);

  // Create test data
  cy.fixture("test-data").then((data) => {
    // Create product masters
    data.productMasters.forEach((product: any) => {
      cy.request({
        method: "POST",
        url: `${Cypress.env("apiUrl")}/api/product-masters`,
        body: product,
        failOnStatusCode: false,
      });
    });

    // Create variant options
    data.variantOptions.forEach((option: any) => {
      cy.request({
        method: "POST",
        url: `${Cypress.env("apiUrl")}/api/variant-options`,
        body: option,
        failOnStatusCode: false,
      });
    });

    // Skip creating variants and bundles for now - too complex with relationships
    // Tests will create these through the UI instead
  });
});

/**
 * Login command (placeholder - extend based on authentication needs)
 */
Cypress.Commands.add("login", () => {
  // For now, just visit the app since there's no authentication
  cy.visit(`${Cypress.env("frontendUrl")}/`);
});
