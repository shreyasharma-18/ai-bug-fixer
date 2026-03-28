const express = require('express');
const router = express.Router();

let currentPercent = 0;

router.get('/', (req, res) => res.json([]));

router.post('/', (req, res) => {
    currentPercent = 0;
    res.json({ id: 'scan-1', status: 'started' });
});

router.get('/:id/progress', (req, res) => {
    if (currentPercent < 100) {
        currentPercent += Math.floor(Math.random() * 15) + 5;
        if (currentPercent > 100) currentPercent = 100;
    }
    res.json({ percent: currentPercent, status: currentPercent === 100 ? 'completed' : 'scanning' });
});

module.exports = router;
