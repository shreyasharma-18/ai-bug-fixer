const express = require('express');
const router = express.Router();

const activities = [
    {
        id: 1,
        type: 'scan',
        title: 'Scan completed for facebook/react',
        subtitle: '12 bugs found',
        time: '2 minutes ago',
        description: '"Automated deep scan identified 3 critical vulnerabilities and 9 high-priority style violations across 42 files."',
        iconType: 'shield',
    },
    {
        id: 2,
        type: 'fix',
        title: 'AI generated a fix for CVE-2023-4567',
        time: '1 hour ago',
        hasActions: true,
        iconType: 'bolt',
    },
    {
        id: 3,
        type: 'pr',
        title: 'Pull request #42 created by Fixer AI',
        time: '3 hours ago',
        stats: ['3 commits', 'CI passing'],
        iconType: 'git-merge',
    },
    {
        id: 4,
        type: 'approval',
        title: 'User Alex Rivera approved a fix for repository-alpha',
        time: 'Yesterday at 4:15 PM',
        userAvatar: 'https://i.pravatar.cc/100?img=12',
        iconType: 'check-circle',
    }
];

router.get('/', (req, res) => {
    res.json(activities);
});

module.exports = router;
