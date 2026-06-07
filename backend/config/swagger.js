const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "Automated Outreach Pipeline API",
    version: "1.0.0",
    description:
      "API documentation for the automated outreach pipeline using company discovery, Prospeo decision-maker and email discovery, and Brevo email sending.",
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Local development server",
    },
  ],
  tags: [
    {
      name: "Pipeline",
      description: "Automated outreach pipeline APIs",
    },
  ],
  paths: {
    "/api/pipeline/run": {
      post: {
        tags: ["Pipeline"],
        summary: "Run automated outreach pipeline",
        description:
          "Takes one company domain as input and runs company discovery, Prospeo contact/email discovery, and optional Brevo email sending.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["domain"],
                properties: {
                  domain: {
                    type: "string",
                    example: "stripe.com",
                  },
                  sendEmails: {
                    type: "boolean",
                    example: false,
                    description:
                      "If true, emails are sent after the safety checkpoint.",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Pipeline executed successfully",
          },
          400: {
            description: "Company domain is missing",
          },
          500: {
            description: "Internal server error",
          },
        },
      },
    },
  },
};

module.exports = swaggerSpec;