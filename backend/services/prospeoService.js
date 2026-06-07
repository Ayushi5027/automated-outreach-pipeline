const axios = require("axios");

const PROSPEO_BASE_URL = "https://api.prospeo.io";

function getHeaders() {
  return {
    "X-KEY": process.env.PROSPEO_API_KEY,
    "Content-Type": "application/json",
  };
}

function extractResults(data) {
  return (
    data?.results ||
    data?.response?.results ||
    data?.data?.results ||
    data?.persons ||
    data?.people ||
    []
  );
}

function extractPersonId(item) {
  return (
    item?.person_id ||
    item?.id ||
    item?.person?.person_id ||
    item?.person?.id ||
    item?.person?._id
  );
}

function extractPerson(item) {
  return item?.person || item;
}

async function getDecisionMakers(companies) {
  if (process.env.MOCK_MODE === "true") {
    return companies.map((company, index) => ({
      companyName: company.name,
      companyDomain: company.domain,
      fullName:
        index === 0 ? "Riya Sharma" : index === 1 ? "Aman Mehta" : "Karan Rao",
      title:
        index === 0 ? "VP Sales" : index === 1 ? "CEO" : "Head of Growth",
      linkedinUrl: `https://linkedin.com/in/mock-contact-${index + 1}`,
      email: `mock${index + 1}@example.com`,
      emailStatus: "verified",
      source: "mock",
    }));
  }

  const finalContacts = [];

  for (const company of companies) {
    try {
      console.log(`Searching Prospeo contacts for ${company.domain}`);

        const searchPayload = {
        page: 1,
        filters: {
            person_search: {
            include: [company.domain],
            },
            max_person_per_company: 3,
        },
        };

      const searchResponse = await axios.post(
        `${PROSPEO_BASE_URL}/search-person`,
        searchPayload,
        { headers: getHeaders() }
      );

      console.log("Prospeo search raw response:");
      console.log(JSON.stringify(searchResponse.data, null, 2));

      const results = extractResults(searchResponse.data);

      if (!Array.isArray(results) || results.length === 0) {
        console.log(`No Prospeo people found for ${company.domain}`);
        continue;
      }

      const limitedResults = results.slice(0, 3);

      for (const item of limitedResults) {
        const person = extractPerson(item);
        const personId = extractPersonId(item);

        const fullName =
          person.full_name ||
          person.name ||
          `${person.first_name || ""} ${person.last_name || ""}`.trim();

        const title =
          person.title ||
          person.job_title ||
          person.current_job_title ||
          "Decision Maker";

        const linkedinUrl =
          person.linkedin_url ||
          person.linkedin ||
          person.linkedin_profile_url ||
          "";

        let email =
          person.email ||
          person.work_email ||
          person.professional_email ||
          "";

        let emailStatus =
          person.email_status ||
          person.status ||
          (email ? "found" : "not_enriched");

        if (!email && personId) {
          try {
            const enrichResponse = await axios.post(
              `${PROSPEO_BASE_URL}/enrich-person`,
              {
                only_verified_email: false,
                data: {
                  person_id: personId,
                },
              },
              { headers: getHeaders() }
            );

            console.log("Prospeo enrich raw response:");
            console.log(JSON.stringify(enrichResponse.data, null, 2));

            const enriched =
              enrichResponse.data?.person ||
              enrichResponse.data?.data?.person ||
              enrichResponse.data?.data ||
              enrichResponse.data;

            email =
              enriched?.email ||
              enriched?.work_email ||
              enriched?.professional_email ||
              "";

            emailStatus =
              enriched?.email_status ||
              enriched?.email_validation_status ||
              (email ? "found" : "not_found");
          } catch (enrichError) {
            console.log(
              `Prospeo enrich failed for ${fullName || personId}:`,
              enrichError.response?.data || enrichError.message
            );
          }
        }

        finalContacts.push({
          companyName: company.name,
          companyDomain: company.domain,
          fullName: fullName || "Unknown Person",
          title,
          linkedinUrl,
          email,
          emailStatus,
          source: "prospeo",
        });
      }
    } catch (error) {
      console.log(
        `Prospeo search failed for ${company.domain}:`,
        error.response?.data || error.message
      );
    }
  }

  return finalContacts;
}

module.exports = { getDecisionMakers };