const express = require('express');
const router = express.Router();

const alerts = [
    { severity: 'Critical', cve: 'CVE-2023-4567', file: 'src/auth/session.ts', repo: 'fixer-core-api', status: 'Open' },
];

router.get('/alerts', (req, res) => res.json(alerts));

module.exports = router;
