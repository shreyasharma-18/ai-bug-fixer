const express = require('express');
const router = express.Router();

const prs = [
    { title: 'Add AI scan integration', author: 'alice', status: 'Open', created: '2 days ago' },
];

router.get('/', (req, res) => res.json(prs));
router.post('/', (req, res) => res.json({ id: 'pr-1', status: 'created' }));

module.exports = router;
