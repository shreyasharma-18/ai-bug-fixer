const express = require('express');
const router = express.Router();

router.get('/stats', (req, res) => {
    res.json({
        healthScore: '94',
        healthTrend: '+2.4%',
        bugsDetected: '1,482',
        bugsTrend: '+12.4%',
        aiSuccessRate: '89.4%',
        successTrend: '+5.2%',
        avgResolution: '2.4 hrs',
        resolutionTrend: '-8.1%',
        securityThreats: '42',
        threatsTrend: '+2.1%',
        securityStatus: 'Secure',
        fixesApplied: '142',
        fixesThisWeek: '+12 this week',
        recentFindings: [
            { id: '1', title: 'Memory Leak in Parser', repo: 'fixer-ai-core', time: '2 hours ago', severity: 'high' },
            { id: '2', title: 'SQL Injection Risk', repo: 'auth-gateway', time: '5 hours ago', severity: 'critical' },
            { id: '3', title: 'Redundant Re-renders', repo: 'frontend-dashboard', time: '1 day ago', severity: 'low' },
        ]
    });
});

module.exports = router;
