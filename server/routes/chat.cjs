// server/routes/chat.cjs
const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');

// Rate limit chat messages to prevent bots from flooding backend automation pipelines
const chatBurstLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 chat messages per minute
  message: { error: 'Too many messages sent. Please slow down.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const chatHourlyLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // Limit each IP to 50 chat messages per hour
  message: { error: 'Hourly chat limit reached. Please try again later or contact us directly.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const MAX_CHAT_INPUT_LENGTH = 1000;

/**
 * POST /api/chat
 * Proxies chat interactions to the backend automation webhook (n8n/Make).
 * Keeps webhook URLs and shared proxy secrets strictly server-side.
 */
router.post('/chat', chatBurstLimiter, chatHourlyLimiter, async (req, res) => {
  const targetWebhookUrl = process.env.N8N_CHAT_WEBHOOK_URL;

  if (!targetWebhookUrl) {
    console.warn('⚠️ N8N_CHAT_WEBHOOK_URL is not configured on the server.');
    return res.status(503).json({
      error: 'Chat service is temporarily unconfigured. Please contact support.'
    });
  }

  const payload = req.body;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return res.status(400).json({ error: 'Invalid chat payload.' });
  }

  // Short-circuit session restore pings from stale/cached clients without hitting n8n
  if (payload.action === 'loadPreviousSession') {
    return res.status(200).json({ data: [] });
  }

  if (payload.chatInput !== undefined) {
    if (typeof payload.chatInput !== 'string') {
      return res.status(400).json({ error: 'Message must be text.' });
    }
    const trimmed = payload.chatInput.trim();
    if (!trimmed) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }
    if (trimmed.length > MAX_CHAT_INPUT_LENGTH) {
      return res.status(400).json({
        error: `Message is too long (max ${MAX_CHAT_INPUT_LENGTH} characters).`
      });
    }
  }

  try {
    const headers = {
      'Content-Type': 'application/json',
    };

    // Optional shared secret forwarded to n8n when Header Auth is enabled
    if (process.env.N8N_CHAT_SECRET) {
      headers['X-Proxy-Secret'] = process.env.N8N_CHAT_SECRET;
    }

    const response = await fetch(targetWebhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    const contentType = response.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const data = await response.json();
      return res.status(response.status).json(data);
    } else {
      const text = await response.text();
      return res.status(response.status).send(text);
    }
  } catch (err) {
    console.error('❌ Chat proxy delivery error:', err.message);
    return res.status(502).json({ error: 'Chat service temporarily unavailable.' });
  }
});

module.exports = router;
