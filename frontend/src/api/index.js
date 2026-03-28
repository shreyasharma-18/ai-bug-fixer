import axios from 'axios';

// Base URL points at the real FastAPI backend (port 8000)
const API_BASE_URL = 'http://localhost:8000';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Repository endpoints (placeholder – backend may add these later)
export const repositoryApi = {
    // Example: get a list of repositories (not yet implemented on backend)
    getRepositories: () => apiClient.get('/repositories'),
    getRepository: (id) => apiClient.get(`/repositories/${id}`),
    getFiles: (id) => apiClient.get(`/repositories/${id}/files`),
};

// Scan workflow endpoints – core of the AI engine
export const scanApi = {
    // Retrieve all scans (optional list view)
    getScans: () => apiClient.get('/scans'),
    // Initiate a new repository scan – triggers Celery background task
    startScan: (repoUrl) => apiClient.post('/scan-repository', { repository_url: repoUrl }),
    // Poll scan status and results
    getScanStatus: (scanId) => apiClient.get(`/scan-status/${scanId}`),
};

// Vulnerability data – fetched after a scan completes
export const vulnerabilityApi = {
    getVulnerabilities: (repoId) => apiClient.get(`/vulnerabilities/${repoId}`),
};

// AI‑driven fix generation
export const aiFixApi = {
    // Matches POST /generate-fix  { code, vulnerability_type }
    generateFix: (code, vulnType = 'bug') =>
        apiClient.post('/generate-fix', { code, vulnerability_type: vulnType }),
    explainVulnerability: (codeSnippet, vulnType, message) =>
        apiClient.post('/explain-vulnerability', { code_snippet: codeSnippet, vulnerability_type: vulnType, message }),
    aiChat: (question, context = null) =>
        apiClient.post('/ai-chat', { question, context }),
};

// Dependency scanning endpoint
export const dependencyApi = {
    scanDependencies: (repoUrl) => apiClient.post('/scan-dependencies', { repository_url: repoUrl }),
};

// Security analytics – overall score and risk level
export const analyticsApi = {
    getSecurityScore: (repoId) => apiClient.get(`/security-score/${repoId}`),
    // Additional analytics can be added here (e.g., trends, stats)
};

// Settings handling (connected to local SQLite backend)
export const settingsApi = {
    getSettings: () => apiClient.get('/settings'),
    updateSettings: (data) => apiClient.post('/settings', data),
    resetWorkspace: () => apiClient.post('/settings/reset')
};

// GitHub PR automation
export const githubApi = {
    createPR: (data) => apiClient.post('/create-pr', data),
};

// Codebase indexing (ChromaDB vector store)
export const indexingApi = {
    indexRepository: (repoPath, collectionName = 'fixer-ai-repo') =>
        apiClient.post('/index-repository', { repo_path: repoPath, collection_name: collectionName }),
    searchCodebase: (query, collectionName = 'fixer-ai-repo') =>
        apiClient.post('/search-codebase', { query, collection_name: collectionName }),
};

// AI Tools (read/write files, run commands)
export const toolsApi = {
    readFile: (filePath) => apiClient.post('/tools/read-file', { file_path: filePath }),
    writeFile: (filePath, content) => apiClient.post('/tools/write-file', { file_path: filePath, content }),
    runCommand: (command) => apiClient.post('/tools/run-command', { command }),
};
// Unified Workspace AI Handler (connects to POST /workspace/chat)
export const workspaceApi = {
    chat: (command, filePath = '', code = '', repoUrl = '') =>
        apiClient.post('/workspace/chat', { command, file_path: filePath, code, repo_url: repoUrl }),
    getHistory: () => apiClient.get('/workspace/history'),
    saveMessage: (payload) => apiClient.post('/workspace/history', payload),
};

export default apiClient;
