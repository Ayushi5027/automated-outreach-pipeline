const axios = require("axios");
const { createEmail } = require("../utils/emailTemplate");

function extractEmail(contact) {
  if (!contact.email) {
    return null;
  }

  if (typeof contact.email === "string") {
    return contact.email;
  }

  if (typeof contact.email === "object") {
    return contact.email.email || null;
  }

  return null;
}

function isValidEmail(email) {
  if (!email) {
    return false;
  }

  if (email.includes("*")) {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function sendEmails(contacts, seedDomain) {
  if (process.env.MOCK_MODE === "true") {
    return contacts.map((contact) => ({
      email: extractEmail(contact),
      status: "mock_sent",
    }));
  }

  const results = [];

  for (const contact of contacts) {
    const actualProspeoEmail = extractEmail(contact);

    let recipientEmail = actualProspeoEmail;

    if (process.env.TEST_EMAIL_MODE === "true") {
      recipientEmail = process.env.TEST_RECIPIENT_EMAIL;
    }

    if (!isValidEmail(recipientEmail)) {
      results.push({
        email: actualProspeoEmail || "missing_email",
        status: "skipped",
        reason: "Invalid, missing, or masked email",
      });
      continue;
    }

    const { subject, htmlContent } = createEmail(contact, seedDomain);

    try {
      const response = await axios.post(
        "https://api.brevo.com/v3/smtp/email",
        {
          sender: {
            name: process.env.SENDER_NAME,
            email: process.env.SENDER_EMAIL,
          },
          to: [
            {
              email: recipientEmail,
              name: contact.fullName || "Recipient",
            },
          ],
          subject,
          htmlContent,
        },
        {
          headers: {
            "api-key": process.env.BREVO_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      results.push({
        originalEmailFromProspeo: actualProspeoEmail,
        sentTo: recipientEmail,
        status: "sent",
        messageId: response.data.messageId,
        note:
          process.env.TEST_EMAIL_MODE === "true"
            ? "Test mode enabled: email sent to test recipient instead of Prospeo contact"
            : "Email sent to Prospeo contact",
      });
    } catch (error) {
      results.push({
        originalEmailFromProspeo: actualProspeoEmail,
        sentTo: recipientEmail,
        status: "failed",
        error: error.response?.data || error.message,
      });
    }
  }

  return results;
}

module.exports = { sendEmails };