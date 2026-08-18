// services/automationService.js
// Helper module to trigger external automations (Make.com, n8n, Zapier, etc.) via a Webhook URL.

// Why a webhook?
// - A webhook is a simple HTTP endpoint provided by an automation platform (Make.com, n8n, Zapier)
//   that accepts incoming POST requests containing data. When called, the automation platform
//   runs a preconfigured workflow (for example: send an email, store a record, post to Slack, etc.).
// - Webhooks are a common integration pattern because they are lightweight and decoupled.

// Why use axios in the backend?
// - axios is a popular, promise-based HTTP client for Node.js and browsers.
// - It provides a clean API for making HTTP requests, automatic JSON serialization/deserialization,
//   and helpful error objects. Using axios in the backend simplifies calling external webhooks/APIs.
// - Note: In Node 18+ a global fetch is available; axios is often preferred for its features and error handling.

// How this fits into AI Automation
// - After the backend generates AI content, it can trigger an automation (via webhook) to
//   perform follow-up actions automatically: emailing the content, saving it to a CRM, posting it to social media, etc.
// - This separation keeps the backend focused on content generation while delegating downstream tasks to specialized automation platforms.

// Usage:
// 1) Set AUTOMATION_WEBHOOK_URL in your environment (.env) to the webhook URL provided by Make/n8n.
// 2) Install axios: npm install axios
// 3) Call triggerAutomation(content, targetEmail) from your route handler.

require('dotenv').config();
const axios = require('axios');

// triggerAutomation sends the generated content and a target email to the configured webhook.
// - content: the text produced by the AI service
// - targetEmail: an optional recipient email for the automation to use (e.g., to send the content)
// The function returns the webhook response data on success or throws on failure.
async function triggerAutomation(content, targetEmail) {
  const webhookUrl = process.env.AUTOMATION_WEBHOOK_URL;
  if (!webhookUrl) {
    throw new Error('AUTOMATION_WEBHOOK_URL is not configured in environment variables');
  }

  // Build the payload expected by your automation workflow. Keep it simple and JSON-friendly.
  const payload = {
    content,
    targetEmail
  };

  // axios.post returns a Promise. Using async/await allows linear, easy-to-read code.
  const response = await axios.post(webhookUrl, payload, {
    headers: { 'Content-Type': 'application/json' },
    timeout: 10000 // 10s timeout to avoid hanging the request indefinitely
  });

  // Return the response data for logging or further processing by the caller.
  return response.data;
}

module.exports = { triggerAutomation };
