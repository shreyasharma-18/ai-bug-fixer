# Fixer AI – Post-Implementation Scalability Evaluation

## "What would break at scale?" (10,000 DAU Scenario)

After implementing the core system, several architectural challenges remain for high-scale operation:

### 1. The GitHub Token Bottleneck
*   **The Issue**: GitHub API has strict rate limits (5,000 requests/hour for GitHub Apps). With 10,000 active users triggering scans, a single app installation will hit these limits within minutes.
*   **The Breakpoint**: Repository cloning and large metadata fetches will start failing with 403 errors.
*   **The Fix**: Implement a **token pooling and rotating strategy**; use GitHub's `@octokit/plugin-throttling` to handle back-offs; and cache repository metadata aggressively in Redis.

### 2. The AI Inference Latency
*   **The Issue**: Deep AI audits (~10 mins) are compute-heavy. Running 20,000 scans daily (2 scans/user) requires massive GPU/TPU resources.
*   **The Breakpoint**: The `axios.post` to the AI engine in `scan_service.js` will time out. The Python engine will exhaust its memory or GPU VRAM.
*   **The Fix**: Decouple the backend from the AI engine using a **Message Queue (RabbitMQ/NATS)**. Convert the AI Engine into a group of autonomous **worker nodes** that pull jobs from the queue.

### 3. Database Write Contention
*   **The Issue**: Every scan produces hundreds of "Findings". Writing these concurrently to the `bugs` and `activity_logs` tables will create WAL (Write-Ahead Log) contention in a single-region PostgreSQL instance.
*   **The Breakpoint**: Insert latencies will spike, leading to failed scans and a laggy UI.
*   **The Fix**: Implement **table partitioning** by date/repository for `bugs` and `activity_logs`. Use **pg_bulkload** or batch inserts instead of individual row writes.

### 4. Real-time State Synchronization
*   **The Issue**: The `ScanProgress` component in the UI currently uses local state and intervals. In a multi-user environment, users need real-time updates from the engine.
*   **The Breakpoint**: Refreshing the page will lose scan progress; users may see stale "Pending" states while the engine is actually working.
*   **The Fix**: Integrate **WebSockets (Socket.io)** or Supabase Realtime to push progress events from the backend to the frontend.

### 5. Disk Space Exhaustion (AI Engine)
*   **The Issue**: The `ScanPipeline` clones repositories to `/tmp/fixer-ai-repos`. 10,000 users cloning large repos will quickly fill up the node's disk.
*   **The Breakpoint**: `git clone` commands will fail with "No space left on device".
*   **The Fix**: Implement a **Clean-up Worker** to delete repo snapshots after 24 hours. Use **shallow clones** (`--depth 1`) to minimize disk footprint.

### 6. Memory Pressure (Node.js API)
*   **The Issue**: Parsing large GitHub JSON responses and managing thousands of concurrent WebSocket connections will increase Node.js heap usage.
*   **The Breakpoint**: The Vercel Serverless functions may hit the 1GB/3GB memory limit and crash.
*   **The Fix**: Stream large responses instead of loading them into memory. Move long-running logic to dedicated worker services (ECS/Kubernetes) instead of serverless functions.

---

## Conclusion
The current architecture is stable for **100-1,000 users**. To reach **10,000+ users**, the shift from **synchronous API calls** to an **asynchronous event-driven architecture** is mandatory. Decoupling the compute-heavy AI engine through a queue is the single most critical stability requirement.
