const header = { name: "X-Requested-With", in: "header", required: true, schema: { type: "string", enum: ["portal"] } };
const lang = { name: "lang", in: "query", schema: { enum: ["fr", "ar", "en"] } };
const page = { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } };
const limit = { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 12 } };

const openapi = {
  openapi: "3.0.3",
  info: {
    title: "Portail JPO — API",
    version: "1.0.0",
    description:
      "REST API of the UMBB Faculty of Sciences Open Day portal. Public content is under /api/v1, the secured back-office under /api/v1/admin. Every POST, PUT, PATCH and DELETE requires the header X-Requested-With: portal. Access and refresh tokens are HttpOnly cookies.",
  },
  servers: [{ url: "/api/v1", description: "Current server" }],
  tags: [
    { name: "Public", description: "Anonymous, published content only" },
    { name: "Auth", description: "Authentication and sessions" },
    { name: "Admin", description: "Secured back-office" },
  ],
  components: {
    securitySchemes: {
      cookieAuth: { type: "apiKey", in: "cookie", name: "access_token" },
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      Localized: {
        type: "object",
        properties: { fr: { type: "string" }, ar: { type: "string" }, en: { type: "string" } },
      },
      Media: {
        type: "object",
        properties: {
          id: { type: "string" },
          url: { type: "string" },
          mime: { type: "string" },
          width: { type: "integer", nullable: true },
          height: { type: "integer", nullable: true },
          alt: { type: "string" },
        },
      },
      Error: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          error: {
            type: "object",
            properties: {
              code: { type: "string", example: "VALIDATION_ERROR" },
              message: { type: "string" },
              details: {
                type: "array",
                items: { type: "object", properties: { field: { type: "string" }, message: { type: "string" } } },
              },
              requestId: { type: "string" },
            },
          },
        },
      },
      StatusChange: {
        type: "object",
        required: ["status"],
        properties: {
          status: { type: "string", enum: ["draft", "pending_review", "published", "archived"] },
          comment: { type: "string", maxLength: 1000 },
        },
      },
      Login: {
        type: "object",
        required: ["email", "password"],
        properties: { email: { type: "string", format: "email" }, password: { type: "string", minLength: 1 } },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          email: { type: "string", format: "email" },
          role: { type: "string", enum: ["admin", "manager"] },
          departmentId: { type: "string", nullable: true },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Public"],
        summary: "Health check (also checks MongoDB)",
        responses: { 200: { description: "{ status: 'ok', db: 'up' }" } },
      },
    },
    "/faculty": {
      get: {
        tags: ["Public"],
        summary: "Faculty information",
        parameters: [lang],
        responses: { 200: { description: "Localized faculty" }, 404: { description: "Not available" } },
      },
    },
    "/departments": {
      get: {
        tags: ["Public"],
        summary: "Six published departments sorted by order",
        parameters: [lang, page, limit],
        responses: { 200: { description: "Departments" } },
      },
    },
    "/departments/{slug}": {
      get: {
        tags: ["Public"],
        summary: "Department page with its published programs",
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }, lang],
        responses: { 200: { description: "Department" }, 404: { description: "Not found" } },
      },
    },
    "/programs": {
      get: {
        tags: ["Public"],
        summary: "Published programs",
        parameters: [
          lang,
          page,
          limit,
          { name: "department", in: "query", schema: { type: "string" } },
          { name: "level", in: "query", schema: { enum: ["licence", "master", "other"] } },
          { name: "q", in: "query", schema: { type: "string" } },
          { name: "sort", in: "query", schema: { type: "string" } },
        ],
        responses: { 200: { description: "Programs" } },
      },
    },
    "/programs/compare": {
      get: {
        tags: ["Public"],
        summary: "Compare two or three programs by slug",
        parameters: [{ name: "slugs", in: "query", required: true, schema: { type: "string" }, example: "programme-1,programme-2" }, lang],
        responses: { 200: { description: "Comparison" }, 400: { description: "Invalid selection" } },
      },
    },
    "/programs/{slug}": {
      get: {
        tags: ["Public"],
        summary: "Program sheet",
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }, lang],
        responses: { 200: { description: "Program" }, 404: { description: "Not found" } },
      },
    },
    "/careers": {
      get: {
        tags: ["Public"],
        summary: "Published careers",
        parameters: [lang, { name: "department", in: "query", schema: { type: "string" } }],
        responses: { 200: { description: "Careers" } },
      },
    },
    "/events": {
      get: {
        tags: ["Public"],
        summary: "Published events",
        parameters: [
          lang,
          { name: "department", in: "query", schema: { type: "string" } },
          { name: "day", in: "query", schema: { type: "string", format: "date" } },
          { name: "featured", in: "query", schema: { enum: ["true", "false"] } },
        ],
        responses: { 200: { description: "Events" } },
      },
    },
    "/events/{id}": {
      get: {
        tags: ["Public"],
        summary: "One published event",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }, lang],
        responses: { 200: { description: "Event" }, 404: { description: "Not found" } },
      },
    },
    "/resources": {
      get: {
        tags: ["Public"],
        summary: "Published resources",
        parameters: [
          lang,
          { name: "department", in: "query", schema: { type: "string" } },
          { name: "type", in: "query", schema: { enum: ["pdf", "video", "link", "gallery"] } },
        ],
        responses: { 200: { description: "Resources" } },
      },
    },
    "/faqs": {
      get: {
        tags: ["Public"],
        summary: "Published FAQs",
        parameters: [lang, { name: "category", in: "query", schema: { enum: ["new_students", "parents", "orientation", "practical"] } }],
        responses: { 200: { description: "FAQs" } },
      },
    },
    "/news": {
      get: {
        tags: ["Public"],
        summary: "Published news, newest first",
        parameters: [lang, page, limit],
        responses: { 200: { description: "News" } },
      },
    },
    "/news/{slug}": {
      get: {
        tags: ["Public"],
        summary: "One news item",
        parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }, lang],
        responses: { 200: { description: "News item" }, 404: { description: "Not found" } },
      },
    },
    "/orientation/questionnaire": {
      get: {
        tags: ["Public"],
        summary: "Active questionnaire without scoring weights",
        parameters: [lang],
        responses: { 200: { description: "Questions and options" } },
      },
    },
    "/orientation/submit": {
      post: {
        tags: ["Public"],
        summary: "Score answers anonymously",
        parameters: [header, lang],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  answers: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        questionId: { type: "string" },
                        optionIds: { type: "array", items: { type: "string" } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Top departments and programs with disclaimer" }, 400: { description: "Invalid answers" } },
      },
    },
    "/contact": {
      post: {
        tags: ["Public"],
        summary: "Send a contact message",
        parameters: [header],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["message"],
                properties: {
                  name: { type: "string" },
                  email: { type: "string", format: "email" },
                  departmentId: { type: "string" },
                  message: { type: "string", minLength: 10, maxLength: 1000 },
                  website: { type: "string", description: "Honeypot, must stay empty" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Received" }, 429: { description: "Rate limited" } },
      },
    },
    "/stats/pageview": {
      post: {
        tags: ["Public"],
        summary: "Anonymous page-view counter",
        parameters: [header],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["path"],
                properties: {
                  path: { type: "string" },
                  locale: { type: "string", enum: ["fr", "ar", "en"] },
                  device: { type: "string", enum: ["mobile", "tablet", "desktop", "other"] },
                },
              },
            },
          },
        },
        responses: { 204: { description: "Recorded or ignored" } },
      },
    },
    "/qr": {
      get: {
        tags: ["Public"],
        summary: "QR code of PUBLIC_PORTAL_URL/?src=qr",
        parameters: [
          { name: "format", in: "query", schema: { enum: ["png", "svg"], default: "png" } },
          { name: "size", in: "query", schema: { type: "integer", default: 512 } },
          { name: "src", in: "query", schema: { type: "string" }, description: "Set to qr to increment the qr_scan metric" },
        ],
        responses: { 200: { description: "QR image" } },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Sign in (sets HttpOnly cookies)",
        parameters: [header],
        requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/Login" } } } },
        responses: { 200: { description: "{ user }" }, 401: { description: "Invalid credentials" }, 429: { description: "Rate limited" } },
      },
    },
    "/auth/refresh": {
      post: {
        tags: ["Auth"],
        summary: "Rotate refresh token",
        parameters: [header],
        responses: { 200: { description: "{ user }" }, 401: { description: "Invalid refresh token" } },
      },
    },
    "/auth/logout": {
      post: { tags: ["Auth"], summary: "Revoke refresh token and clear cookies", parameters: [header], responses: { 200: { description: "Signed out" } } },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Current account",
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: { 200: { description: "{ user }" }, 401: { description: "Not authenticated" } },
      },
    },
    "/auth/me/password": {
      patch: {
        tags: ["Auth"],
        summary: "Change password and revoke other sessions",
        security: [{ cookieAuth: [] }],
        parameters: [header],
        responses: { 200: { description: "Password updated" }, 400: { description: "Incorrect current password" } },
      },
    },
    "/auth/forgot-password": {
      post: {
        tags: ["Auth"],
        summary: "Request a reset link",
        parameters: [header],
        responses: { 200: { description: "Always generic" } },
      },
    },
    "/auth/reset-password": {
      post: {
        tags: ["Auth"],
        summary: "Set a new password from a reset token",
        parameters: [header],
        responses: { 200: { description: "Password reset" }, 400: { description: "Invalid or expired token" } },
      },
    },
    "/admin/dashboard": {
      get: { tags: ["Admin"], summary: "Counters per status, pending reviews, new messages", security: [{ cookieAuth: [] }], responses: { 200: { description: "Dashboard" } } },
    },
    "/admin/faculty": {
      get: { tags: ["Admin"], summary: "Full faculty document", security: [{ cookieAuth: [] }], responses: { 200: { description: "Faculty" } } },
      put: { tags: ["Admin"], summary: "Update faculty (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Updated" } } },
    },
    "/admin/media": {
      get: { tags: ["Admin"], summary: "Media library (manager: own uploads)", security: [{ cookieAuth: [] }], parameters: [page, limit], responses: { 200: { description: "Media" } } },
      post: {
        tags: ["Admin"],
        summary: "Upload an image (JPEG, PNG, WebP)",
        security: [{ cookieAuth: [] }],
        requestBody: {
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  file: { type: "string", format: "binary" },
                  "alt[fr]": { type: "string" },
                  "alt[ar]": { type: "string" },
                  "alt[en]": { type: "string" },
                  "rights[holder]": { type: "string" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Media record" }, 413: { description: "Too large" }, 415: { description: "Unsupported type" } },
      },
    },
    "/admin/files": {
      post: {
        tags: ["Admin"],
        summary: "Upload a PDF document",
        security: [{ cookieAuth: [] }],
        requestBody: { content: { "multipart/form-data": { schema: { type: "object", properties: { file: { type: "string", format: "binary" } } } } } },
        responses: { 201: { description: "Media record" }, 415: { description: "Unsupported type" } },
      },
    },
    "/admin/media/{id}": {
      put: { tags: ["Admin"], summary: "Update alt and rights", security: [{ cookieAuth: [] }], responses: { 200: { description: "Updated" } } },
      delete: { tags: ["Admin"], summary: "Delete unreferenced media (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Deleted" }, 409: { description: "Still referenced" } } },
    },
    "/admin/orientation/questions": {
      get: { tags: ["Admin"], summary: "Questions with weights (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Questions" } } },
      post: { tags: ["Admin"], summary: "Create a question (admin)", security: [{ cookieAuth: [] }], responses: { 201: { description: "Created" } } },
    },
    "/admin/orientation/questions/{id}": {
      put: { tags: ["Admin"], summary: "Update a question (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Updated" } } },
      delete: { tags: ["Admin"], summary: "Delete a question (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Deleted" } } },
    },
    "/admin/orientation/questions/reorder": {
      patch: { tags: ["Admin"], summary: "Reorder questions (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Reordered" } } },
    },
    "/admin/messages": {
      get: { tags: ["Admin"], summary: "Messages (manager: own department)", security: [{ cookieAuth: [] }], parameters: [page, limit], responses: { 200: { description: "Messages" } } },
    },
    "/admin/messages/{id}": {
      patch: { tags: ["Admin"], summary: "Mark read or answered", security: [{ cookieAuth: [] }], responses: { 200: { description: "Updated" } } },
      delete: { tags: ["Admin"], summary: "Delete (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Deleted" } } },
    },
    "/admin/users": {
      get: { tags: ["Admin"], summary: "List accounts (admin)", security: [{ cookieAuth: [] }], parameters: [page, limit], responses: { 200: { description: "Users" } } },
      post: {
        tags: ["Admin"],
        summary: "Create an account (admin); without password an invitation email is sent",
        security: [{ cookieAuth: [] }],
        responses: { 201: { description: "Created" } },
      },
    },
    "/admin/users/{id}": {
      put: { tags: ["Admin"], summary: "Update name, role or departmentId (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Updated" } } },
    },
    "/admin/users/{id}/status": {
      patch: { tags: ["Admin"], summary: "Activate or deactivate (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Updated" } } },
    },
    "/admin/users/{id}/reset-password": {
      post: { tags: ["Admin"], summary: "Send a reset link (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Sent" } } },
    },
    "/admin/stats/overview": {
      get: { tags: ["Admin"], summary: "Visits, orientation, QR scans, downloads (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Totals" } } },
    },
    "/admin/stats/timeseries": {
      get: { tags: ["Admin"], summary: "Counts per day or week (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Series" } } },
    },
    "/admin/stats/pages": {
      get: { tags: ["Admin"], summary: "Top paths (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Top paths" } } },
    },
    "/admin/stats/breakdown": {
      get: { tags: ["Admin"], summary: "Visits by device, locale or department (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Breakdown" } } },
    },
    "/admin/stats/export": {
      get: { tags: ["Admin"], summary: "CSV export (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "CSV" } } },
    },
    "/admin/audit-logs": {
      get: { tags: ["Admin"], summary: "Audit trail (admin)", security: [{ cookieAuth: [] }], parameters: [page, limit], responses: { 200: { description: "Audit entries" } } },
    },
    "/admin/qr": {
      get: { tags: ["Admin"], summary: "Download QR code (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "QR image" } } },
    },
  },
};

const adminResources = ["departments", "programs", "careers", "events", "resources", "faqs", "news"];
for (const resource of adminResources) {
  openapi.paths[`/admin/${resource}`] = {
    get: {
      tags: ["Admin"],
      summary: `List ${resource} (manager: own department)`,
      security: [{ cookieAuth: [] }],
      parameters: [
        page,
        limit,
        { name: "status", in: "query", schema: { enum: ["draft", "pending_review", "published", "archived"] } },
        { name: "department", in: "query", schema: { type: "string" } },
        { name: "q", in: "query", schema: { type: "string" } },
      ],
      responses: { 200: { description: `${resource} list` } },
    },
    post: {
      tags: ["Admin"],
      summary: `Create ${resource}`,
      description: ["faqs", "news", "departments"].includes(resource) ? "Administrators only." : "Allowed for administrators and managers (forced to their department).",
      security: [{ cookieAuth: [] }],
      responses: { 201: { description: "Created as draft" }, 403: { description: "Forbidden" } },
    },
  };
  openapi.paths[`/admin/${resource}/{id}`] = {
    get: {
      tags: ["Admin"],
      summary: `Get one ${resource}`,
      security: [{ cookieAuth: [] }],
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      responses: { 200: { description: resource }, 404: { description: "Not found" } },
    },
    put: {
      tags: ["Admin"],
      summary: `Update ${resource}`,
      security: [{ cookieAuth: [] }],
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      responses: { 200: { description: "Updated" }, 403: { description: "Forbidden" } },
    },
    delete: {
      tags: ["Admin"],
      summary: `Delete ${resource} (admin; drafts only, other statuses are archived)`,
      security: [{ cookieAuth: [] }],
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      responses: { 200: { description: "Deleted or archived" }, 409: { description: "Dependencies" } },
    },
  };
  openapi.paths[`/admin/${resource}/{id}/status`] = {
    patch: {
      tags: ["Admin"],
      summary: `Change ${resource} status`,
      description: "Managers may submit for review; only administrators may publish. Invalid transitions return 409.",
      security: [{ cookieAuth: [] }],
      parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
      requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/StatusChange" } } } },
      responses: { 200: { description: "Updated" }, 403: { description: "Forbidden transition" }, 409: { description: "Publish requirements missing" } },
    },
  };
}

openapi.paths["/admin/faqs/reorder"] = {
  patch: { tags: ["Admin"], summary: "Reorder FAQs (admin)", security: [{ cookieAuth: [] }], responses: { 200: { description: "Reordered" } } },
};

module.exports = openapi;
