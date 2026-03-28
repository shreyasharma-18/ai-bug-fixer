const express = require('express');
const router = express.Router();

const bugs = [
    { id: '1', file: 'src/auth/login.ts', type: 'Memory Leak', severity: 'Critical', confidence: 98, fix: true },
    { id: '2', file: 'api/v1/users.py', type: 'SQL Injection', severity: 'High', confidence: 92, fix: true },
];

router.get('/', (req, res) => {
    res.json(bugs);
});

module.exports = router;
