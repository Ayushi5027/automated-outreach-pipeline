const axios = require("axios");

async function getLookalikeCompanies(seedDomain) {
  if (process.env.MOCK_MODE === "true") {
    return [
      { name: "Acme CRM", domain: "acmecrm.com", source: "mock" },
      { name: "Growthly", domain: "growthly.io", source: "mock" },
      { name: "SalesPilot", domain: "salespilot.ai", source: "mock" },
    ];
  }

  const provider = process.env.COMPANY_DISCOVERY_PROVIDER;

  if (provider === "apollo") {
    return await getCompaniesFromApollo(seedDomain);
  }

  throw new Error("No valid company discovery provider configured");
}

async function getCompaniesFromApollo(seedDomain) {
  const response = await axios.post(
    "https://api.apollo.io/v1/mixed_companies/search",
    {
      q_organization_domains: seedDomain,
      page: 1,
      per_page: 5,
    },
    {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
        "X-Api-Key": process.env.APOLLO_API_KEY,
      },
    }
  );

  const organizations = response.data.organizations || [];

  return organizations.map((org) => ({
    name: org.name,
    domain: org.primary_domain || org.website_url,
    source: "apollo",
  }));
}

module.exports = { getLookalikeCompanies };