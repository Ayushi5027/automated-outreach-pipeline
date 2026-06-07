# Automated Outreach Pipeline

An end-to-end automated cold outreach pipeline built for the Vocallabs/Subspace SDE Intern assignment.

The system takes one company domain as input and automatically runs company discovery, decision-maker discovery, email discovery, and personalized email sending with a safety checkpoint before emails are sent.

## Project Overview

The goal of this project is to build an automated outreach engine where a user provides a single company domain and the system handles the rest of the pipeline without manual handoffs.

Example input:

```text
stripe.com
```

The application then performs:

```text
Company discovery
→ Decision-maker discovery
→ Email discovery
→ Personalized email sending
```

The original assignment suggested Ocean.io, Prospeo, Eazyreach, and Brevo. Since Ocean.io blocked student email signup, Apollo is used as the company discovery alternative. Since Eazyreach credits were not available as per the assignment FAQ, Prospeo is used for both decision-maker discovery and email discovery.

## Features

* One-domain input pipeline
* Apollo API integration for company discovery
* Prospeo API integration for people, LinkedIn, and email discovery
* Brevo API integration for personalized email sending
* Safety checkpoint before email sending
* Test email mode to avoid sending to masked/invalid emails
* WebSocket-based live pipeline logs
* Swagger API documentation
* HTML, CSS, and JavaScript frontend
* Modular backend service structure
* Python helper for contact cleanup/deduplication
* Error handling for missing domains, missing contacts, and failed email delivery

## Tech Stack

### Backend

* Node.js
* Express.js
* JavaScript
* RESTful API integration
* Socket.IO / WebSockets
* Swagger
* dotenv
* Axios

### Frontend

* HTML5
* CSS3
* JavaScript

### Helper

* Python

### APIs Used

* Apollo API
* Prospeo API
* Brevo API

## Pipeline Flow

```text
User enters company domain
        ↓
Apollo finds company information
        ↓
Prospeo finds people, LinkedIn URLs, and email data
        ↓
Application shows a summary as safety checkpoint
        ↓
If sendEmails is true, Brevo sends personalized emails
```

## Why Apollo Instead of Ocean.io?

Ocean.io was part of the original assignment flow, but Ocean.io did not allow signup with the student email because the domain was already linked to an existing workspace.

The assignment FAQ allowed using an Ocean.io alternative. Therefore, Apollo is used as the company discovery provider.

## Why Prospeo Instead of Eazyreach?

The original pipeline used Eazyreach for email resolution. However, the assignment FAQ clarified that Eazyreach credits were not available for everyone and Prospeo could be used instead to find people, LinkedIn URLs, and email IDs.

Therefore, Prospeo is used for:

```text
Company domain → people + LinkedIn URLs + email data
```

## Safety / Test Email Mode

Prospeo may return masked emails such as:

```text
t*********@stripe.com
```

These are verified but not fully revealed emails. Since masked emails are not valid recipients, the application includes a safe test mode.

When `TEST_EMAIL_MODE=true`, the system still calls the real Brevo API, but sends the generated outreach email to a verified test email instead of sending it to masked or invalid Prospeo emails.

This proves Brevo integration using the real API while avoiding unsafe or invalid outreach.

## Environment Variables

Create a `.env` file inside the `backend` folder.

```env
PORT=5000

COMPANY_DISCOVERY_PROVIDER=apollo
MOCK_MODE=false

APOLLO_API_KEY=your_apollo_api_key
PROSPEO_API_KEY=your_prospeo_api_key
BREVO_API_KEY=your_brevo_api_key

SENDER_EMAIL=your_verified_brevo_email
SENDER_NAME=Ayushi

TEST_EMAIL_MODE=true
TEST_RECIPIENT_EMAIL=your_test_email
```

Create a `.env.example` file without real secrets:

```env
PORT=5000

COMPANY_DISCOVERY_PROVIDER=apollo
MOCK_MODE=false

APOLLO_API_KEY=
PROSPEO_API_KEY=
BREVO_API_KEY=

SENDER_EMAIL=
SENDER_NAME=

TEST_EMAIL_MODE=true
TEST_RECIPIENT_EMAIL=
```

Important: Do not push the `.env` file to GitHub.

## Project Structure

```text
automated-outreach-pipeline
│
├── backend
│   ├── config
│   │   └── swagger.js
│   │
│   ├── routes
│   │   └── pipelineRoutes.js
│   │
│   ├── services
│   │   ├── companyDiscoveryService.js
│   │   ├── prospeoService.js
│   │   ├── brevoService.js
│   │   └── pipelineService.js
│   │
│   ├── utils
│   │   └── emailTemplate.js
│   │
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── python-helper
│   └── clean_data.py
│
├── screenshots
│
├── README.md
└── .gitignore
```

## How to Run the Project

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/automated-outreach-pipeline.git
cd automated-outreach-pipeline
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the `backend` folder and add your API keys.

### 4. Start the backend

```bash
npm run dev
```

Backend will run on:

```text
http://localhost:5000
```

Swagger documentation will be available at:

```text
http://localhost:5000/api-docs
```

### 5. Start the frontend

Open a new terminal:

```bash
cd frontend
python -m http.server 5500
```

Frontend will run on:

```text
http://localhost:5500
```

## API Endpoint

### Run Pipeline

```http
POST /api/pipeline/run
```

Request body:

```json
{
  "domain": "stripe.com",
  "sendEmails": true
}
```

Sample successful response:

```json
{
  "success": true,
  "data": {
    "summary": {
      "seedDomain": "stripe.com",
      "companiesFound": 1,
      "contactsFound": 3,
      "emailsResolved": 3
    },
    "emailResults": [
      {
        "sentTo": "test@example.com",
        "status": "sent",
        "messageId": "<message-id@smtp-relay.mailin.fr>",
        "note": "Test mode enabled: email sent to test recipient instead of Prospeo contact"
      }
    ]
  }
}
```

## Edge Cases Handled

* Missing domain returns a 400 response
* Empty domain is rejected
* Missing contacts do not crash the pipeline
* Masked emails are skipped or routed through safe test mode
* Brevo failures are captured per email
* `sendEmails=false` stops email sending at the safety checkpoint
* External API errors are handled gracefully

## Swagger Testing

Open:

```text
http://localhost:5000/api-docs
```

Use:

```json
{
  "domain": "stripe.com",
  "sendEmails": false
}
```

to test the discovery and safety checkpoint.

Use:

```json
{
  "domain": "stripe.com",
  "sendEmails": true
}
```

to test Brevo email sending in test mode.

## Frontend Demo

The frontend provides:

* Domain input field
* Send emails checkbox
* Live WebSocket logs
* JSON result summary

Example logs:

```text
Pipeline started for domain: stripe.com
Stage 1: Finding lookalike companies...
Found 1 lookalike company
Stage 2: Finding decision-makers and emails using Prospeo...
Found 3 contacts from Prospeo
Safety checkpoint reached. Summary generated.
Stage 3: Sending personalized emails using Brevo...
Email stage completed. 3 processed.
```

## Demo Notes

In the demo, the system uses live Apollo, Prospeo, and Brevo APIs.

Prospeo returned verified but masked emails because full email reveal was not available. To avoid sending to invalid or masked email addresses, the system uses `TEST_EMAIL_MODE=true`, which routes the generated outreach emails to a verified test email while still calling the real Brevo API.

The Brevo `messageId` confirms successful email sending.

## Future Improvements

* Add pagination for Apollo and Prospeo results
* Add retry logic for rate-limited API calls
* Add duplicate contact removal
* Add better domain validation
* Add CSV export of contacts
* Add campaign history storage
* Add database support
* Add queue-based email sending
* Add authentication for users
* Add production deployment using Docker

## Author

Ayushi Vardhan

## Project Summary

Built a full-stack automated outreach pipeline using Node.js, Express, REST APIs, WebSockets, Swagger, HTML, CSS, JavaScript, and Python. Integrated Apollo for company discovery, Prospeo for decision-maker and email discovery, and Brevo for personalized email sending with a safety checkpoint and test-recipient mode.
