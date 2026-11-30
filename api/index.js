require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Routes
const appRoutes = require('./routes/app.routes');
const campaignRoutes = require('./routes/campaign.routes');
const installRoutes = require('./routes/install.routes');
const analyticsRoutes = require('./routes/analytics.routes');

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running'
  });
});

// Mount Routers
app.use('/api/apps', appRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/v1/install', installRoutes);
app.use('/api/analytics', analyticsRoutes);


// 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found.'
    }
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Error]', err.stack);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred.'
    }
  });
});

// For Vercel Serverless (do not call app.listen automatically if deployed on vercel)
// Vercel handles the server creation when it imports this file.
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;
