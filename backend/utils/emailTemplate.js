function createEmail(contact, seedDomain) {
  const firstName = contact.fullName?.split(" ")[0] || "there";

  const subject = `Quick idea for ${contact.companyName}`;

  const htmlContent = `
    <p>Hi ${firstName},</p>

    <p>I came across ${contact.companyName} while researching companies similar to ${seedDomain}.</p>

    <p>I noticed your work in ${contact.title || "growth and operations"}, and thought this might be relevant.</p>

    <p>We help teams automate outreach workflows end-to-end, from sourcing to personalized email execution.</p>

    <p>Would you be open to a quick 10-minute conversation this week?</p>

    <p>Best,<br/>Ayushi</p>
  `;

  return { subject, htmlContent };
}

module.exports = { createEmail };