const express = require('express');
const router = express.Router();

// Mock data based on frontend expectations
const repositories = [
    { id: '1', name: 'facebook/react', language: 'JavaScript', lastScan: '2h ago', bugs: { count: 12 }, security: { count: 3, severity: 'CRITICAL' } },
    { id: '2', name: 'vercel/next.js', language: 'TypeScript', lastScan: '45m ago', bugs: { count: 0 }, security: { count: 1, severity: 'MEDIUM' } },
    { id: '3', name: 'django/django', language: 'Python', lastScan: '1d ago', bugs: { count: 42 }, security: { count: 8, severity: 'CRITICAL' } },
];

router.get('/', (req, res) => {
    res.json(repositories);
});

router.get('/:id', (req, res) => {
    const repo = repositories.find(r => r.id === req.params.id);
    if (repo) {
        res.json({
            ...repo,
            description: 'AI Autonomous Bug Fixing Platform and codebase analyzer.',
            stars: 1245,
            forks: 312,
            commits: 842,
            branches: 12,
            contributors: 27,
            url: `https://github.com/${repo.name}`
        });
    } else {
        res.status(404).json({ error: 'Repository not found' });
    }
});

router.get('/:id/files', (req, res) => {
    res.json([
        {
            type: 'folder', name: 'src', children: [
                {
                    type: 'folder', name: 'components', children: [
                        { type: 'file', name: 'AuthContext.tsx' },
                        { type: 'file', name: 'Navbar.tsx' }
                    ]
                },
                { type: 'file', name: 'App.tsx' }
            ]
        },
        { type: 'file', name: 'package.json' },
        { type: 'file', name: 'tsconfig.json' }
    ]);
});

module.exports = router;
