const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const repositoryRoutes = require('./routes/repositories');
const scanRoutes = require('./routes/scans');
const bugRoutes = require('./routes/bugs');
const fixRoutes = require('./routes/fixes');
const prRoutes = require('./routes/pull-requests');
const securityRoutes = require('./routes/security');
const analyticsRoutes = require('./routes/analytics');
const activityRoutes = require('./routes/activity');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/repositories', repositoryRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/bugs', bugRoutes);
app.use('/api/fixes', fixRoutes);
app.use('/api/pull-requests', prRoutes);
app.use('/api/security', securityRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/activity', activityRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date() });
});

app.listen(PORT, () => {
    console.log(`Fixer AI Backend running on port ${PORT}`);
});
