const axios = require("axios");

async function resolveEmails(contacts) {
  if (process.env.MOCK_MODE === "true") {
    return contacts.map((contact, index) => ({
      ...contact,
      email: `mock${index + 1}@example.com`,
      emailStatus: "verified",
    }));
  }

  const resolvedContacts = [];

  for (const contact of contacts) {
    if (!contact.linkedinUrl) continue;

    try {
      const response = await axios.post(
        "https://api.eazyreach.app/email-finder",
        {
          linkedin_url: contact.linkedinUrl,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.EAZYREACH_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );

      resolvedContacts.push({
        ...contact,
        email: response.data.email,
        emailStatus: response.data.status || "unknown",
      });
    } catch (error) {
      console.log(`Eazyreach failed for ${contact.linkedinUrl}: ${error.message}`);
    }
  }

  return resolvedContacts;
}

module.exports = { resolveEmails };