const express = require('express');
const cors = require('cors');
require('dotenv').config();

// 1. استدعاء الخدمات الخاصة بالـ AI والـ Automation
const { generateAIContent } = require('./services/aiService');
const { triggerAutomation } = require('./services/automationService');

const app = express();
const PORT = Number(process.env.PORT) || 8000;

app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
  res.json({ message: 'Server is running' });
});

app.post('/api/generate', async (req, res) => {
  try {
    const { topic, tone, targetAudience, targetEmail } = req.body || {};

    if (!topic || !tone || !targetAudience || !targetEmail) {
      return res.status(400).json({
        message: 'topic, tone, targetAudience and targetEmail are required.'
      });
    }

    // 1. توليد النص باستخدام aiService
    let aiText = '';
    try {
      aiText = await generateAIContent({ topic, tone, targetAudience });
    } catch (aiErr) {
      console.error('AI Generation Error:', aiErr.message);
      aiText = `Headline: ${topic}\n\nThis is a fallback marketing text for topic: ${topic}.`;
    }

    // 2. إرسال البيانات للـ Webhook باستخدام automationService
    let automationStatus = false;
    try {
      const automationResult = await triggerAutomation(aiText, targetEmail);
      console.log('Webhook triggered successfully:', automationResult);
      automationStatus = true;
    } catch (autoErr) {
      console.warn('Automation trigger failed:', autoErr.message);
    }

    // 3. إرجاع الرد للـ React
    res.json({
      success: true,
      text: aiText,
      automationStatus,
      source: process.env.GENAI_API_KEY ? 'ai-service' : 'fallback',
    });

  } catch (error) {
    console.error('Error details:', error.message);
    res.status(500).json({
      message: 'Error generating AI content or triggering automation.',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const nextPort = port + 1;
      console.warn(`Port ${port} is busy. Trying ${nextPort} instead.`);
      startServer(nextPort);
      return;
    }

    console.error('Server error:', error);
    process.exit(1);
  });
}

startServer(PORT);