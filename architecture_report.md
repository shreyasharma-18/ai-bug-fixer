# Fixer AI – Architecture Stress Test Report

---

## 1️⃣ Schema Stress Test

### Core Entities & Relationships

| Table | Primary Key | Important Columns | Description |
|-------|--------------|-------------------|-------------|
| **users** | `id` (uuid) | `email`, `clerk_user_id`, `name`, `created_at`, `last_login_at` | Application users (auth via Clerk) |
| **github_accounts** | `id` (uuid) | `user_id` (fk → users.id), `github_username`, `github_user_id`, `access_token_encrypted`, `installed_at` | Linked GitHub accounts |
| **repositories** | `id` (uuid) | `github_account_id` (fk), `repo_full_name`, `repo_id`, `default_branch`, `visibility`, `created_at` | Repositories that the platform scans |
| **scans** | `id` (uuid) | `repository_id` (fk), `triggered_by_user_id` (fk), `status`, `started_at`, `finished_at`, `scan_hash` | Individual AI scan runs |
| **scan_findings** | `id` (uuid) | `scan_id` (fk), `file_path`, `line_start`, `line_end`, `type` (bug|vuln), `severity`, `title`, `description`, `detected_at` | Findings produced by the AI engine |
| **fix_suggestions** | `id` (uuid) | `finding_id` (fk), `suggested_diff`, `confidence_score`, `generated_at` | AI‑generated fix proposals |
| **pull_requests** | `id` (uuid) | `repository_id` (fk), `scan_id` (fk), `pr_number`, `pr_url`, `status`, `created_at`, `merged_at` | PRs created for accepted fixes |
| **activity_logs** | `id` (uuid) | `user_id` (fk), `action_type`, `entity_type`, `entity_id`, `metadata_json`, `created_at` | Auditable activity stream |
| **scan_analytics** | `id` (uuid) | `scan_id` (fk), `duration_ms`, `num_findings`, `num_fixes_applied`, `cost_estimate_usd`, `recorded_at` | Per‑scan analytics |

### Foreign Keys & Indexes

* `github_accounts.user_id` → `users.id` (ON DELETE CASCADE)
* `repositories.github_account_id` → `github_accounts.id` (ON DELETE CASCADE)
* `scans.repository_id` → `repositories.id`
* `scans.triggered_by_user_id` → `users.id`
* `scan_findings.scan_id` → `scans.id`
* `fix_suggestions.finding_id` → `scan_findings.id`
* `pull_requests.repository_id` → `repositories.id`
* `pull_requests.scan_id` → `scans.id`
* `activity_logs.user_id` → `users.id`
* `scan_analytics.scan_id` → `scans.id`

**Indexes** (B‑Tree unless otherwise noted)

* `users.email` (unique)
* `github_accounts.github_user_id` (unique)
* `repositories.repo_full_name` (unique per github_account)
* `scans.status` + `started_at` (composite for queue ordering)
* `scan_findings.type`, `scan_findings.severity` (filtering findings)
* `pull_requests.pr_number` (unique per repository)
* `activity_logs.created_at` (time‑series queries)
* `scan_analytics.recorded_at`

### Simulation of 10,000 Daily Active Users (DAU)

Assumptions:
* Avg. each user triggers **2 scans per day** (≈20k scans).
* Avg. **5 findings** per scan → 100k findings.
* 30 % of findings generate a fix suggestion → 30k suggestions.
* 10 % of suggestions become PRs → 3k PRs.

#### Potential Bottlenecks & Slow Queries
1. **`scans` table pagination** – queries ordering by `status` + `started_at` for the scan queue will scan many rows if the index is not covering. With 20k new rows daily, the index must be **clustered** or **partitioned** by day.
2. **`scan_findings` filtering** – UI dashboards often request `WHERE scan_id = X AND type = 'bug'`. A composite index on `(scan_id, type, severity)` is required; otherwise full table scans of millions of rows become expensive.
3. **`activity_logs`** – heavy write load (writes per user action). Without partitioning, the table will grow quickly, degrading insert performance.
4. **`github_accounts.access_token_encrypted`** – large BLOBs can bloat row size; storing tokens in a separate secure vault table reduces row size.
5. **Foreign‑key cascades** – deleting a user triggers cascade deletes across many tables; a bulk delete can lock tables.

#### Redundant Relationships
* `scan_analytics` duplicates data already derivable from `scans` + `scan_findings`. Keeping it denormalized is acceptable for reporting, but ensure it is **materialized view**‑based, not a separate write‑heavy table.
* `pull_requests` stores `repository_id` even though it can be derived via `scans.repository_id`. Keeping it simplifies queries but adds redundancy; consider a **computed column**.

#### Scaling Issues
* Single‑region Postgres (Supabase) will become a write hotspot for `activity_logs` and `scan_findings`. Horizontal scaling via **sharding** (by `repository_id` or date) or moving heavy write tables to **Citus**‑style distributed Postgres is advisable.
* High‑frequency inserts into `scans` and `scan_findings` can cause **write‑ahead‑log (WAL) contention**.

### Schema Improvements for Reliability & Scale
1. **Partition `scan_findings` and `activity_logs` by month** using PostgreSQL native partitioning. This keeps each partition < 10 M rows at 100k daily findings.
2. **Cluster `scans` on `(status, started_at)`** to keep the queue ordering fast.
3. **Add covering indexes**:
   * `(scan_id, type, severity, created_at)` for finding queries.
   * `(user_id, created_at)` for activity feed.
4. **Move GitHub tokens to a separate `github_secrets` table** with `token_encrypted` and a one‑to‑one FK.
5. **Introduce a read‑replica** for analytics dashboards; write‑only primary handles inserts.
6. **Use materialized view `repo_scan_summary`** to aggregate per‑repo statistics, refreshed every few minutes.
7. **Implement soft‑deletes** (`deleted_at` timestamp) instead of cascade deletes to avoid massive lock‑outs.
8. **Consider using UUID v7 (time‑ordered)** for primary keys to improve index locality.

---

## 2️⃣ Security Blind Spot Audit

| Area | Potential Risk | Impact | Mitigation |
|------|----------------|--------|------------|
| **Authentication Bypass** | Mis‑configured Clerk JWT validation or token replay. | Unauthorized access to scans & PR creation. | Verify JWT signature on every request, enforce short token lifetimes, implement token revocation list for compromised tokens. |
| **Rate Abuse** | Unauthenticated endpoints (e.g., health checks) allow brute‑force scanning. | Exhaust compute resources, cost spikes. | Apply **IP‑based rate limiting** (e.g., 100 requests/min per IP) via Vercel edge middleware; require Clerk auth for all API routes. |
| **API Misuse** | Public `/scan` endpoint could be invoked with arbitrary repo URLs. | Potential GitHub token leakage, scanning of malicious repos. | Whitelist only repositories linked to a user’s GitHub account; validate that the repo belongs to the authenticated user’s installed GitHub App. |
| **Data Exposure** | Storing GitHub access tokens in plaintext or insufficient encryption. | Token theft → full repo access. | Encrypt tokens at rest using **AES‑256‑GCM** with a key stored in Vercel’s secret manager; never log token values. |
| **Client Trust Issues** | Frontend trusting data from API without verification (e.g., scan results). | UI could display forged findings. | Sign scan result payloads with a server‑side HMAC; client verifies signature before rendering. |
| **GitHub Token Security** | Tokens stored in Supabase, transmitted over internal network without TLS termination. | Man‑in‑the‑middle attacks. | Enforce **TLS 1.3** everywhere; use Vercel’s internal network encryption; rotate tokens every 30 days. |
| **Supply‑Chain Risks** | AI microservice pulls models from external URLs. | Model tampering → malicious code suggestions. | Host models in a **private artifact registry**; verify SHA‑256 checksum before loading. |
| **Cross‑Site Request Forgery (CSRF)** | Browser can auto‑send authenticated requests to API. | Unintended scan triggers or PR creation. | Use **SameSite=Strict** cookies for Clerk session; require `X‑CSRF‑Token` header for state‑changing endpoints. |
| **Open Redirects** | OAuth callback URLs not whitelisted. | Phishing attacks. | Strictly validate `redirect_uri` against a whitelist stored in environment variables. |
| **Insufficient Logging** | Lack of audit trails for token usage. | Difficulty detecting abuse. | Log every token usage with masked token ID, repository, and IP; store logs in immutable storage (e.g., CloudWatch). |

**General Recommendations**
* Adopt **Zero‑Trust** networking – each service authenticates to every other via mTLS.
* Enable **audit logging** in Supabase and Vercel; ship logs to a SIEM.
* Implement **secret rotation** pipelines for GitHub tokens and AI service credentials.
* Conduct **regular penetration testing** focusing on OAuth flow and API endpoints.

---

## 3️⃣ Vendor Lock‑In Risk Analysis

| Service | Lock‑In Factor | Migration Challenge | Mitigation Strategies |
|---------|----------------|--------------------|----------------------|
| **Supabase (Postgres + Auth)** | Tight coupling to Supabase‑specific auth tables & realtime API. | Moving to another provider (e.g., AWS RDS + Cognito) requires rewriting auth layer and data access patterns. | Abstract data access via **Repository Pattern**; keep auth data in plain PostgreSQL tables (avoid Supabase‑only RPCs). Use **OAuth2** standard flows so Clerk can be swapped. |
| **Clerk** | Proprietary SDK & UI components. | Replacing with Auth0 or custom JWT solution means UI changes and session handling rewrite. | Encapsulate Clerk calls behind an **Auth Service** interface; keep UI components thin and replaceable. |
| **Vercel** | Serverless edge functions with built‑in CDN. | Migrating to AWS Lambda or Cloudflare Workers requires re‑writing deployment scripts, environment variable handling, and possibly adjusting cold‑start performance. | Use **Infrastructure‑as‑Code (Terraform)** with abstracted provider variables; keep functions framework‑agnostic (e.g., Express‑compatible). |
| **GitHub App** | Dependency on GitHub API rate limits and webhook format. | Switching to GitLab or Bitbucket would need new OAuth app, webhook handling, and API adapters. | Implement a **GitProvider abstraction layer**; define a common interface (`listRepos`, `createPR`, `fetchFile`) with adapters for each provider. |
| **AI Microservice (Python)** | Model hosting location & custom inference server. | Moving to a managed AI platform (e.g., Vertex AI) may require different request/response schemas. | Keep the microservice **stateless** and expose a **REST/GRPC contract**; containerize it so it can be redeployed elsewhere. |

**Overall Architecture to Reduce Lock‑In**
* **Domain‑Driven Design** with clear bounded contexts (Auth, Repo Integration, Scanning, Analytics).
* **Adapter pattern** for external services (GitHub, Auth, AI). Swappable implementations live in separate modules.
* Store all **configuration** (endpoints, credentials) in environment variables; avoid hard‑coded SDK calls.
* Use **standard SQL** (PostgreSQL) without Supabase‑specific extensions.
* Deploy via **Docker Compose** locally; CI/CD scripts generate provider‑specific manifests (Vercel, AWS) from the same source.

---

## 4️⃣ Cloud Cost Simulation

| Scale | Daily Users | Approx. Scans/day | DB Reads/writes | AI Compute (GPU hrs) | Storage (GB) | Bandwidth (GB) | Monthly Cost Estimate |
|-------|--------------|-------------------|-----------------|----------------------|--------------|----------------|----------------------|
| **Low** | 100 | 200 | 1.2 M reads, 0.3 M writes | 0.5 h (CPU‑only inference) | 20 | 15 | **≈ $850** |
| **Medium** | 1,000 | 2,000 | 12 M reads, 3 M writes | 5 h (mixed CPU/GPU) | 150 | 120 | **≈ $4,200** |
| **High** | 10,000 | 20,000 | 120 M reads, 30 M writes | 45 h (GPU‑accelerated) | 1.2 TB | 1.1 TB | **≈ $22,000** |

**Cost Drivers**
* **Database I/O** – each scan reads repository files and writes findings; high read volume dominates.
* **AI Compute** – model inference is the most expensive; GPU usage scales linearly with scans.
* **Storage** – raw repo snapshots + diff blobs; grows with number of repositories and scan history.
* **Bandwidth** – cloning repos from GitHub and serving diff assets to the UI.

### Cost‑Control Strategies
1. **Cache repo snapshots** in a CDN (Vercel Edge) to avoid repeated GitHub fetches.
2. **Batch write** findings per scan (bulk inserts) to reduce transaction overhead.
3. **Tiered AI models** – lightweight static analysis for low‑severity scans, full model only for high‑severity.
4. **Cold‑storage** for old scan data (e.g., move > 30‑day findings to S3/Blob storage).
5. **Auto‑scale read‑replicas** based on query load; shut down replicas during off‑peak.
6. **Implement usage quotas** per user to prevent runaway scan loops.

---

## 5️⃣ Failure Mode Simulation

### Scenario: Traffic Spike (10× sudden load) + Partial Service Outage
* **First component to fail** – **AI microservice** (GPU pool saturation). Latency spikes > 30 s, causing request timeouts.
* **Secondary impact** – **scan queue** backs up, leading to increased DB write pressure on `scans` and `scan_findings`.
* **Potential data inconsistency** – If a scan aborts mid‑process, partial findings may be persisted without a corresponding `scan` status update, breaking analytics.
* **Monitoring gaps** – Lack of **distributed tracing** makes it hard to pinpoint latency source.

### Safeguards
1. **Circuit Breaker** around AI service calls; fallback to a *quick static analysis* mode.
2. **Queue system** (e.g., Redis Streams) decouples request ingestion from AI processing; back‑pressure handled gracefully.
3. **Idempotent scan jobs** – store a `job_token` and ensure each step checks for completion before proceeding.
4. **Health checks & alerts** – monitor CPU/GPU utilization, queue length, DB write latency; trigger auto‑scale of AI workers.
5. **Transactional consistency** – wrap scan creation and findings insertion in a **single DB transaction**; roll back on failure.
6. **Observability stack** – OpenTelemetry instrumentation across API, AI service, and DB; centralize logs in a log aggregation service.

---

## 6️⃣ Completion vs Stability Check (100× Scale Goal)

### Technical Debt Risks
* **Monolithic API layer** – tightly coupled routes increase deployment risk; should be split into micro‑services (Auth, Scan, Analytics).
* **Hard‑coded GitHub URLs** – prevents future support for other providers.
* **Lack of feature flags** – rolling out new AI models without toggles can cause outages.
* **Direct DB writes from frontend** (via Supabase client) – bypasses business logic validation.

### Scaling Limitations
* **Single‑region PostgreSQL** will become a bottleneck; need **sharding** or **Citus**.
* **AI inference** – GPU pool must be horizontally scalable; consider **Kubernetes** with auto‑scaling.
* **WebSocket connections** for real‑time scan progress may hit connection limits on Vercel; move to a dedicated **Pub/Sub** service.

### Recommendations for 100× Scale
1. **Adopt a micro‑service architecture** early; containerize each domain.
2. **Introduce a message broker** (e.g., NATS or RabbitMQ) for scan job dispatch.
3. **Implement read‑replicas** and **partitioned tables** for analytics.
4. **Use feature‑flag framework** (LaunchDarkly‑style) for AI model rollouts.
5. **Externalize configuration** and keep provider adapters interchangeable.
6. **Invest in automated chaos testing** (e.g., Gremlin) to validate failure‑mode safeguards.

---

## 📌 Final Evaluation – What Would Break at Scale?

1. **Database Write Contention** – Without sharding/partitioning, the `scan_findings` and `activity_logs` tables will experience lock contention, leading to timeouts and lost data.
2. **AI Service Saturation** – A single GPU pool cannot handle 10× spikes; request queuing will overflow, causing timeouts and incomplete scans.
3. **Vendor‑Specific Coupling** – Supabase‑only auth and Vercel edge functions make migration impossible without a full rewrite; any outage in those services would cripple the platform.
4. **Monolithic API** – A single Node.js server becomes a single point of failure; scaling horizontally is limited by stateful in‑memory caches.
5. **Insufficient Observability** – Without distributed tracing, root‑cause analysis during spikes will be slow, prolonging recovery.
6. **Rate‑Limit Exhaustion on GitHub** – High scan volume may hit GitHub API limits; without token pooling and back‑off strategies, scans will fail.
7. **Cost Explosion** – Uncontrolled AI compute and storage growth can quickly exceed budget; lack of tiered processing leads to unnecessary GPU usage.

**Mitigation Path** – Prioritize decoupling (message broker), database partitioning, horizontal AI worker scaling, and provider‑agnostic adapters. Implement robust observability and cost‑control measures now to avoid catastrophic failures when the user base grows.

---

*Prepared by the senior full‑stack architect for Fixer AI.*
