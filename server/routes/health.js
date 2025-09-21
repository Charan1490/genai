const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// @route   GET /api/health/status
// @desc    Comprehensive health check
// @access  Public
router.get('/status', async (req, res) => {
  const healthCheck = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    services: {}
  };

  try {
    // Check Database Connection
    const dbState = mongoose.connection.readyState;
    healthCheck.services.database = {
      status: dbState === 1 ? 'connected' : 'disconnected',
      state: dbState,
      host: mongoose.connection.host || 'unknown'
    };

    // Check Memory Usage
    const memoryUsage = process.memoryUsage();
    healthCheck.services.memory = {
      rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`,
      heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
      heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
      external: `${Math.round(memoryUsage.external / 1024 / 1024)}MB`
    };

    // Check if critical services are healthy
    const dbHealthy = healthCheck.services.database.status === 'connected';

    if (!dbHealthy) {
      healthCheck.status = 'DEGRADED';
      return res.status(503).json(healthCheck);
    }

    // If database is connected, consider system healthy
    healthCheck.status = 'OK';
    res.status(200).json(healthCheck);
  } catch (error) {
    healthCheck.status = 'ERROR';
    healthCheck.error = error.message;
    res.status(500).json(healthCheck);
  }
});

// @route   GET /api/health/database
// @desc    Database health check
// @access  Public
router.get('/database', async (req, res) => {
  try {
    const dbStats = await mongoose.connection.db.admin().ping();
    const collections = await mongoose.connection.db.listCollections().toArray();
    
    res.status(200).json({
      status: 'OK',
      ping: dbStats,
      collections: collections.length,
      connectionState: mongoose.connection.readyState,
      host: mongoose.connection.host,
      name: mongoose.connection.name
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      error: error.message
    });
  }
});

// @route   GET /api/health/metrics
// @desc    System metrics
// @access  Public
router.get('/metrics', (req, res) => {
  const metrics = {
    timestamp: new Date().toISOString(),
    uptime: {
      seconds: process.uptime(),
      formatted: formatUptime(process.uptime())
    },
    memory: process.memoryUsage(),
    cpu: process.cpuUsage(),
    version: {
      node: process.version,
      platform: process.platform,
      arch: process.arch
    },
    environment: process.env.NODE_ENV || 'development'
  };

  res.status(200).json(metrics);
});

// Helper function to format uptime
function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  return `${days}d ${hours}h ${minutes}m ${secs}s`;
}

module.exports = router;