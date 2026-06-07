const { getLookalikeCompanies } = require("./companyDiscoveryService");
const { getDecisionMakers } = require("./prospeoService");
const { sendEmails } = require("./brevoService");

async function runPipeline(seedDomain, sendEmailFlag, io) {
  io.emit("pipeline-log", `Pipeline started for domain: ${seedDomain}`);

  io.emit("pipeline-log", "Stage 1: Finding lookalike companies...");
  const companies = await getLookalikeCompanies(seedDomain);
  io.emit("pipeline-log", `Found ${companies.length} lookalike companies`);

  io.emit(
    "pipeline-log",
    "Stage 2: Finding decision-makers and emails using Prospeo..."
  );
  const contacts = await getDecisionMakers(companies);
  io.emit(
    "pipeline-log",
    `Found ${contacts.length} contacts from Prospeo`
  );

  const summary = {
    seedDomain,
    companiesFound: companies.length,
    contactsFound: contacts.length,
    emailsResolved: contacts.filter((contact) => contact.email).length,
    companies,
    contacts,
  };

  io.emit("pipeline-log", "Safety checkpoint reached. Summary generated.");

  let emailResults = [];

  if (sendEmailFlag === true) {
    io.emit("pipeline-log", "Stage 3: Sending personalized emails using Brevo...");
    emailResults = await sendEmails(
      contacts.filter((contact) => contact.email),
      seedDomain
    );
    io.emit(
      "pipeline-log",
      `Email stage completed. ${emailResults.length} processed.`
    );
  } else {
    io.emit("pipeline-log", "Email sending skipped. User confirmation not given.");
  }

  return {
    summary,
    emailResults,
  };
}

module.exports = { runPipeline };