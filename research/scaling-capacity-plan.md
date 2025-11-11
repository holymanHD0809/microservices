### Scaling & Capacity Plan — theo phases (tham chiếu từ architecture.md)

Assumptions chung (điều chỉnh theo thực tế khi có số liệu):
- SLO quan trọng: API p95 ≤ 150ms (user-facing), error rate ≤ 0.5%, availability ≥ 99.9% (MVP) → ≥ 99.95% (Enterprise).
- Target CPU utilization: 50–65% (headroom cho burst), memory ≤ 70% ổn định.
- Headroom: 30% cho peak/burst; scale-out trước khi queue backlog > 30s.
- Idempotency cho các thao tác thanh toán/đặt hàng để safe retry.
- Auto-scaling dựa trên nhiều tín hiệu: CPU, RPS/request queue length, latency p95, custom metrics (Kafka lag, Redis ops, HPA custom metrics).

---

## Phase 1 (MVP) — Single region, baseline HPA, simple persistence

Traffic mục tiêu:
- Peak concurrent users: 1–3k
- API RPS tổng: 200–500 rps (burst 800 rps)
- Payment auth: 30–80 rps (burst 150 rps)

Kế hoạch năng lực (ước lượng khởi điểm — tinh chỉnh bằng load test):
- API Gateway
  - 2 replicas (500m CPU, 512–1024Mi). HPA: min=2, max=6; target CPU=60%; scale on p95 latency > 120ms.
  - Rate limit: 200 rps/tenant (MVP), global cap 800 rps, burst token bucket 2×.
- User, Product, Cart, Order (stateless services)
  - Mỗi service: 2 replicas (300–500m CPU, 512Mi). HPA: min=2, max=6; CPU 60%, req rate per pod ≤ 120 rps.
  - Cart dùng Redis: 1 primary (1–2 vCPU, 2–4Gi) + 1 replica (optional). Maxmemory policy: allkeys-lru. AOF bật.
- Payment Service
  - 3 replicas (500–700m CPU, 1Gi). HPA: min=3, max=8; scale thêm khi authorization latency p95 > 120ms hoặc queue len > 100.
  - Webhook workers: 2–3 replicas; consumer lag < 5s.
- Notification, Analytics (ingest nhẹ), Review, Shipping, Promotion
  - 1–2 replicas mỗi service. HPA min=1/2, max=4. Batch/async ưu tiên queue.
- Databases (Postgres for Users/Orders/Payments)
  - 1 primary (2–4 vCPU, 8–16Gi), 1 read-replica (nếu có). Connection pool per service: 20–50.
  - IOPS dự trù: 3–5k (EBS gp3/gp2). WAL archiving + daily snapshots.
- Message broker (Kafka/RabbitMQ) — nếu dùng
  - MVP có thể bắt đầu với 1–3 nodes nhỏ (2 vCPU, 8Gi). Topic partitions: 6–12 cho order/payment/webhook.
- Elasticsearch (nếu bật search)
  - 3 data nodes nhỏ (2 vCPU, 8Gi), 1 master eligible. Shard/replica minimal.

Policies & các ngưỡng scale:
- HPA signals: CPU 60%; custom metrics: rps/pod, latency p95, queue_length, Kafka consumer lag.
- Pod disruption budgets (PDB) đảm bảo ≥ 1–2 pods alive/service.
- Readiness/liveness tuned để tránh thundering herd.
- Load test mục tiêu: 1.2×–1.5× peak (600–750 rps), giữ p95 ≤ 150ms.

Chi phí & guardrails:
- Giới hạn max replicas per namespace để tránh over-scale lỗi.
- Theo dõi cost per rps; target baseline: ≤ $X/1000 rps (đặt trong FinOps).

---

## Phase 2 — Kubernetes production, autoscaling nâng cao, caching & async

Traffic mục tiêu:
- Peak concurrent users: 10–20k
- API RPS tổng: 1–2.5k rps (burst 4k rps)
- Payment auth: 150–300 rps (burst 600 rps)

Nâng cấp năng lực:
- API Gateway
  - 4–6 replicas (1 vCPU, 1–2Gi). HPA: min=4, max=16; thêm autoscaling theo req/sec & p95 latency.
  - WAF bật rule set, CDN cache cho static/GET.
- Core services (User/Product/Cart/Order/Payment)
  - 4–6 replicas mỗi service (600–800m CPU, 1–2Gi). HPA max=20.
  - Circuit breaker + retry budgets; bulkhead cho Payment.
  - Redis cluster mode (3 shards nhỏ) cho cart/session/rate limit.
- Payment Service
  - 6–8 replicas; worker pool tách: auth workers và webhook workers. Separate HPA.
  - Idempotency store (Redis/Postgres) benchmark để bảo đảm ≤ 5ms/pipeline.
- Databases (Postgres)
  - Primary 4–8 vCPU, 16–32Gi RAM; 2 read replicas cho analytics/reporting.
  - Connection pooling layer (PgBouncer) để bảo vệ DB.
  - Partitioning bảng orders/payments theo thời gian; index chiến lược.
- Kafka/RabbitMQ
  - Kafka: 3–5 brokers (4–8 vCPU, 16–32Gi). Partitions tăng (24–48) cho topics chính.
  - Retention hợp lý; compaction cho event-sourcing topics nếu dùng.
- Elasticsearch
  - 3–6 data nodes (4 vCPU, 16Gi), 3 master; shard sizing ≤ 50Gi/shard.

Policies & các ngưỡng scale:
- Multi-metric HPA (CPU + QPS + latency + queue lag). Kích hoạt VPA recommendation (không tự động apply cho stateless).
- Horizontal scaling ưu tiên; vertical scaling theo khuyến nghị sau 2–3 vòng thử tải.
- PDB: minAvailable=2–3 cho core services.
- Target utilization: CPU 55–60%, Memory ≤ 70%; burst headroom 40% ở gateway/payment.
- Load test: 1.5× peak (≥ 3.5k rps), p95 ≤ 150ms, error rate ≤ 0.5%.

Độ tin cậy & DR:
- Multi-AZ, RTO ≤ 30 phút cho DB (failover); RPO ≤ 5 phút (replication).
- Backpressure: queue size alerts; auto scale workers theo lag.

Chi phí & tối ưu:
- Bật cluster autoscaler; node groups theo profile (compute-heavy vs memory-heavy).
- Sử dụng spot/preemptible cho workers không critical (analytics, notifications).

---

## Phase 3 (Enterprise) — High scale, multi-region, SLO chặt, cost/perf tối ưu

Traffic mục tiêu:
- Peak concurrent users: 50–100k
- API RPS tổng: 6–12k rps (burst 20k rps)
- Payment auth: 600–1.5k rps (burst 3k rps)

Kiến trúc & năng lực:
- Multi-region active-active cho API read-heavy; Payment/Order active-passive hoặc active-active với idempotency mạnh + reconciliation.
- API Gateway
  - 12–24 replicas/region; autoscale theo QPS và p95 (đặt SLO regional).
  - Anycast/CDN; global rate limit + per-tenant quotas.
- Core services
  - 10–30 replicas/service/region; partition theo domain nếu cần (cart shard by userId, order by region).
  - Service mesh mTLS, locality-aware routing, retry budgets.
- Payment Service
  - Workers tách theo flow (auth/capture/refund/webhook). Scale workers theo queue lag và PSP status.
  - Circuit breaker với fallback queues cho sự cố PSP; outbox pattern.
- Databases
  - Postgres: logical replication cross-region; primary/standby hoặc multi-primary (cân nhắc chi phí/độ phức tạp).
  - Read replicas per region 2–3; partitioning theo thời gian + hot/cold storage.
  - Redis: Geo-replication/active-active (Conflict-free CRDT nếu phù hợp) cho session/cart; TTL kiểm soát.
- Kafka
  - 6–9 brokers (8–16 vCPU, 32–64Gi). Cross-region replication (MirrorMaker 2).
  - Partitions 96–200 cho topics high-throughput. Consumer groups scale tự động.
- Elasticsearch/OLAP
  - ES: 6–12 data nodes (8 vCPU, 32Gi). ClickHouse/BigQuery cho analytics chính; streaming ingest.

Policies & ngưỡng:
- Autoscaling đa chiều: CPU, QPS, latency SLO, error budgets, queue lag, Kafka lag, Redis hit ratio (< 90% → scale cache hoặc warming).
- PDB nghiêm ngặt (minAvailable ≥ 40–60% replicas).
- Canary/Blue-Green deploy; pod surge kiểm soát để giữ SLO.
- Load test: 2× peak (≥ 24k rps), p95 ≤ 150ms, tail p99 ≤ 300ms; chaos tests.

Độ tin cậy & DR:
- Multi-region failover runbooks; RTO ≤ 15 phút; RPO ≤ 1 phút cho dữ liệu thanh toán/đơn hàng.
- Backups: PITR Postgres, snapshot ES hằng giờ cho chỉ số quan trọng.
- Error budget policy: giảm velocity khi vượt budget.

FinOps & tối ưu chi phí:
- Rightsizing định kỳ theo VPA recommendations + lịch tải (scale-to-zero services phụ).
- Tiered storage (S3/Glacier) cho logs/analytics; downsampling metrics lâu dài.
- Cost per transaction KPI: tối ưu ≤ $Y / 1k giao dịch.

---

## Kiểm chứng & quy trình

- Benchmark & Load testing
  - Công cụ: k6/Locust/Artillery. Kịch bản: login, browse, add-to-cart, checkout, webhooks.
  - Test ma trận theo phase: baseline, peak, failure injection (network/PSP slow, DB failover).
- Observability
  - SLO dashboards per service; alerts theo latency p95/p99, error rate, queue lag, Kafka lag.
  - Capacity dashboards: CPU/mem utilization, rps per pod, cost per rps.
- Change management
  - Mỗi thay đổi cấu hình autoscaling/pod resources đều IaC + review.
  - Lưu kết quả test và quyết định rightsizing kèm artifact version.

---

## Bảng tham chiếu nhanh (initial sizing gợi ý)

- API Gateway: 1 vCPU/1–2Gi per pod; 400–700 rps/pod (tùy WAF/mTLS).
- Stateless services: 600–800m CPU/1Gi per pod; 100–150 rps/pod (handler chuẩn).
- Payment Service: 700–1000m CPU/1–2Gi per pod; 60–120 rps/pod (tùy PSP latency).
- Redis: 1–4 vCPU/4–8Gi cho MVP; cluster mode Phase 2+.
- Postgres: 4–8 vCPU/16–32Gi Phase 2+; PgBouncer; IOPS 8–12k khi tăng tải.
- Kafka: 3–5 brokers (Phase 2), 6–9 (Phase 3); partitions scale theo throughput.

Lưu ý: Sizing là điểm khởi đầu; bắt buộc hiệu chỉnh theo kết quả quan trắc và thử tải thực tế.


