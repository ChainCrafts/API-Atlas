export const DEMO_ECOMMERCE_SPEC = {
  openapi: "3.0.3",
  info: {
    title: "Nova Commerce API",
    version: "2.4.0",
    description: "Enterprise e-commerce API specification covering user authentication, product catalog, cart management, order checkout, and payment processing.",
    contact: {
      name: "API Support Team",
      email: "api-support@novacommerce.io"
    }
  },
  servers: [
    {
      url: "https://api.novacommerce.io/v2",
      description: "Production API Server"
    },
    {
      url: "https://staging-api.novacommerce.io/v2",
      description: "Staging Server"
    }
  ],
  tags: [
    { name: "Auth", description: "User authentication, JWT token generation, and password resets" },
    { name: "Users", description: "User profile management and address books" },
    { name: "Products", description: "Catalog search, product details, inventory, and categories" },
    { name: "Orders", description: "Cart management, order checkout, and tracking" },
    { name: "Payments", description: "Payment gateway integration, Stripe webhooks, and refunds" }
  ],
  paths: {
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Authenticate user & issue JWT tokens",
        description: "Exchanges user credentials for an access token and refresh token.",
        operationId: "loginUser",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string", example: "jane.doe@example.com" },
                  password: { type: "string", example: "SuperSecret123!" }
                },
                required: ["email", "password"]
              }
            }
          }
        },
        responses: {
          "200": {
            description: "Authentication successful",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    accessToken: { type: "string" },
                    refreshToken: { type: "string" },
                    expiresIn: { type: "integer", example: 3600 }
                  }
                }
              }
            }
          },
          "401": { description: "Invalid email or password" }
        }
      }
    },
    "/auth/refresh": {
      post: {
        tags: ["Auth"],
        summary: "Refresh access token",
        operationId: "refreshToken",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  refreshToken: { type: "string" }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "New token issued" },
          "400": { description: "Invalid or expired refresh token" }
        }
      }
    },
    "/users/me": {
      get: {
        tags: ["Users"],
        summary: "Get current authenticated user profile",
        operationId: "getCurrentUser",
        security: [{ BearerAuth: [] }],
        responses: {
          "200": { description: "User profile details" },
          "401": { description: "Unauthorized" }
        }
      },
      put: {
        tags: ["Users"],
        summary: "Update current user profile info",
        operationId: "updateCurrentUser",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object" }
            }
          }
        },
        responses: {
          "200": { description: "Profile updated successfully" }
        }
      }
    },
    "/users/{userId}/addresses": {
      get: {
        tags: ["Users"],
        summary: "List user saved shipping addresses",
        parameters: [
          { name: "userId", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "200": { description: "List of addresses" }
        }
      }
    },
    "/products": {
      get: {
        tags: ["Products"],
        summary: "Search and filter product catalog",
        parameters: [
          { name: "search", in: "query", required: false, schema: { type: "string" } },
          { name: "category", in: "query", required: false, schema: { type: "string" } },
          { name: "page", in: "query", required: false, schema: { type: "integer" } },
          { name: "limit", in: "query", required: false, schema: { type: "integer" } }
        ],
        responses: {
          "200": { description: "Paginated list of products" }
        }
      },
      post: {
        tags: ["Products"],
        summary: "Create new product listing (Admin)",
        security: [{ BearerAuth: ["admin"] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object" }
            }
          }
        },
        responses: {
          "201": { description: "Product created" }
        }
      }
    },
    "/products/{productId}": {
      get: {
        tags: ["Products"],
        summary: "Get detailed product specifications & stock",
        parameters: [
          { name: "productId", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "200": { description: "Product details" },
          "404": { description: "Product not found" }
        }
      },
      delete: {
        tags: ["Products"],
        summary: "Remove product listing [Deprecated]",
        deprecated: true,
        parameters: [
          { name: "productId", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "204": { description: "Product deleted" }
        }
      }
    },
    "/orders": {
      get: {
        tags: ["Orders"],
        summary: "List customer order history",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "status", in: "query", required: false, schema: { type: "string" } }
        ],
        responses: {
          "200": { description: "Order list" }
        }
      },
      post: {
        tags: ["Orders"],
        summary: "Create new shopping cart order",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object" }
            }
          }
        },
        responses: {
          "201": { description: "Order created successfully" }
        }
      }
    },
    "/orders/{orderId}": {
      get: {
        tags: ["Orders"],
        summary: "Get order status & tracking info",
        parameters: [
          { name: "orderId", in: "path", required: true, schema: { type: "string" } }
        ],
        responses: {
          "200": { description: "Order details" }
        }
      }
    },
    "/payments/charge": {
      post: {
        tags: ["Payments"],
        summary: "Process credit card payment",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  orderId: { type: "string" },
                  paymentMethodId: { type: "string" },
                  amount: { type: "number" }
                }
              }
            }
          }
        },
        responses: {
          "200": { description: "Payment captured successfully" },
          "402": { description: "Payment required / card declined" }
        }
      }
    },
    "/payments/refund": {
      post: {
        tags: ["Payments"],
        summary: "Issue refund for canceled order",
        security: [{ BearerAuth: ["admin"] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object" }
            }
          }
        },
        responses: {
          "200": { description: "Refund processed" }
        }
      }
    }
  }
};
