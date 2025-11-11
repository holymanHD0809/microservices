# Architecture — E-commerce Microservices Platform

> Tài liệu kiến trúc cho nền tảng e‑commerce microservices, production‑ready.

---

## 1. Mục tiêu (Goals)

- Xây dựng nền tảng e‑commerce **cloud‑native**, **scalable**, **resilient**, **secure**.
- Hỗ trợ **deploy độc lập** cho từng microservice và **auto‑scale** theo tải.
- Đảm bảo **thanh toán nhanh** (<100ms) với idempotency & audit trail.
- Dễ quan sát (metrics, logs, tracing) và có CI/CD, IaC đầy đủ.

---

## 2. Thiết kế kiến trúc tổng quát

- Kiến trúc: **Microservices** theo Domain‑Driven Design (DDD).
- Mô hình giao tiếp:

  - **Synchronous**: REST / gRPC cho các yêu cầu tức thời (auth, payment).
  - **Asynchronous**: Kafka / RabbitMQ cho events, integration, retry.

- Entry point: **API Gateway** (Kong/Traefik) xử lý routing, auth, rate‑limit.
- Service mesh: **Istio/Linkerd** cho observability + mTLS.
- Data patterns: **Polyglot persistence**, **CQRS** & **Event Sourcing** cho các domain cần.

---

## 3. Danh sách microservices (short)

- **[API Gateway](checklist/api-gateway.md)**: authentication, rate limiting, routing, TLS termination.
- **[User Service](checklist/user-service.md)**: auth (JWT/OAuth2), profile, roles (Postgres).
- **[Product Catalog Service](checklist/product-catalog-service.md)**: CRUD product, categories, inventory snapshot (Postgres + Elasticsearch).
- **[Cart Service](checklist/cart-service.md)**: session, cart operations (Redis for session + Postgres optional).
- **[Order Service](checklist/order-service.md)**: order orchestration, saga/compensation, state machine (Postgres).
- **[Payment Service](checklist/payment-service.md)**: gateway adapters, idempotency, webhooks, PCI‑DSS flow.
- **[Notification Service](checklist/notification-service.md)**: email/SMS/push (MQ-backed workers).
- **[Analytics Service](checklist/analytics-service.md)**: events ingestion, OLAP (ClickHouse/BigQuery).
- **[Review Service](checklist/review-service.md)**: reviews, ratings (MongoDB).
- **[Shipping Service](checklist/shipping-service.md)**: carriers integration, label generation.
- **[Promotion Service](checklist/promotion-service.md)**: coupons, rules engine.
- **[Audit Service](checklist/audit-service.md)**: immutable logs, compliance.

---

## 4. Payment Service — thiết kế chi tiết (high level)

- **Adapter pattern**: provider adapter (Stripe, PayPal, local)
- **Idempotency**: dedupe bằng `idempotency_key` trước khi charge
- **Latency target**: sync authorization <100ms (optimize critical path)
- **Retry strategy**: exponential backoff cho transient errors; dead‑letter queue cho persistent failures
- **Webhook handling**: verify signatures, process async via MQ
- **Security**: tokenization, no sensitive data lưu trữ, Vault cho secrets
- **Audit**: audit trail (immutable events) + structured logs

---

## 5. Data storage & patterns

- **PostgreSQL**: OLTP cho Users, Orders, Payments (ACID)
- **Redis**: session, cache, rate limit counters
- **Elasticsearch**: product search, analytics indexing
- **MongoDB**: flexible documents (reviews, catalog drafts)
- **ClickHouse / BigQuery**: OLAP, analytics
- **S3**: object storage (images, exports, backups)
- **Kafka**: event streaming (ordering, inventory changes, analytics)

Patterns:

- **CQRS**: separation of read vs write models cho Product/Order/Analytics
- **Event sourcing** (tùy chọn): cho domain có yêu cầu audit/temporal

---

## 6. Kubernetes & Deployment

- **Namespaces**: dev / staging / prod
- **Workloads**: Deployments (stateless), StatefulSets (databases)
- **Services**: ClusterIP cho internal, LoadBalancer cho external
- **Ingress**: Traefik / Nginx Ingress Controller
- **Config**: ConfigMaps / Secrets, Vault integration
- **Autoscaling**: HPA (CPU/Memory/custom metrics via Prometheus)
- **Storage**: PV/PVC cho DB; backup policy (daily snapshots)
- **Network**: NetworkPolicies, PodSecurityPolicies (or PodSecurity admission)
- **Resource quotas**: enforce limits per namespace

---

## 7. Observability & Monitoring

- **Metrics**: Prometheus + Grafana (service, infra, custom app metrics)
- **Logging**: ELK stack or Loki + Grafana (structured logs JSON)
- **Tracing**: Jaeger / Zipkin (distributed tracing for request flows)
- **Health checks**: liveness & readiness endpoints
- **Alerting**: Alertmanager (integration Slack/PagerDuty)
- **SLOs/SLIs**: set for API p95, error rate, payment latency

---

## 8. Security & Compliance

- **Authentication**: JWT / OAuth2; SSO optional
- **Service-to-service auth**: mTLS + short‑lived certs (SPIFFE/SPIRE)
- **Secrets**: HashiCorp Vault + K8s Secrets (encrypted at rest)
- **Network**: strict NetworkPolicies, WAF at edge
- **Hardening**: vulnerability scans (Trivy/Snyk) in CI
- **Compliance**: PCI‑DSS for payments (no CC data stored), GDPR controls for PII

---

## 9. CI/CD & IaC

- **CI**: GitHub Actions / GitLab CI

  - Unit tests, lint, static analysis, container image build
  - Security scans, dependency checks

- **CD**: ArgoCD / Flux (GitOps) or GitHub Actions deploy jobs

  - Canary / Blue‑Green options, automated rollbacks

- **IaC**: Terraform + Terragrunt (multi‑env)
- **Helm charts**: templated deployments per service

---

## 10. Reliability & Resilience

- **Circuit breaker** + retry policies (Polly/Resilience4j)
- **Bulkhead isolation** between critical services
- **Rate limiting & throttling** at gateway
- **Chaos testing**: Chaos Mesh / Gremlin for resilience validation
- **Backups**: DB snapshots + backup retention policies

---

## 11. Testing Strategy

- Unit tests (target 80%+ for core modules)
- Integration tests (service interactions)
- Contract tests (consumer-driven contracts)
- End‑to‑end tests (Cypress / Playwright)
- Load & perf tests (k6, Artillery)
- Security tests (SAST/DAST)

---

## 12. Operational runbooks (tóm tắt)

- **Incident triage**: runbook bước đầu — xác định scope, impact, affected services
- **Rollback process**: Helm rollback, CD rollback playbook
- **Database failover**: promote replica -> primary
- **Payment incidents**: isolate payment queue, replay webhooks, engage provider support
- **Oncall playbook**: Pager escalation, logs & tracing checklist

---

## 13. Deliverables & Checklist

- Microservices codebase với Dockerfile
- Helm charts + k8s manifests
- Terraform infra modules
- CI/CD workflows (pipeline yaml)
- Swagger/OpenAPI docs cho mỗi service
- Monitoring dashboards (Grafana) + alerts
- Load testing report + capacity plan
- Architecture diagrams (sequence, deployment, data flow)
- Runbooks & operational docs

---

## 14. Roadmap gợi ý (3 phases)

- **Phase 1 (MVP)**: User, Product, Cart, Order, Payment, API Gateway, local Docker Compose, basic CI/CD
- **Phase 2**: K8s deploy, HPA, Redis cache, Elasticsearch, message broker, observability
- **Phase 3 (Enterprise)**: Multi‑region, ML recommendations, advanced routing, PCI audit, GitOps, autoscaling tuning

---

## 15. Tính năng bổ sung cần thiết (Essential Add-ons)

Để nền tảng sẵn sàng cho quy mô doanh nghiệp và tích hợp thực tế, bổ sung các tính năng quan trọng sau:

### A. Tenant / Multi‑tenancy

- Hỗ trợ multi‑tenant (SaaS) với: tenant isolation, per‑tenant configs, billing metrics.
- Options: schema per tenant, or shared schema + tenant_id scoping.

### B. Feature Flags

- Triển khai feature flags (LaunchDarkly/Unleash) cho rollout từng tính năng, A/B testing và gradual release.

### C. Marketplace / Multi-vendor support

- Quản lý sellers, vendor onboarding, revenue share, payouts.
- Seller-specific catalogue, shipping, and settlement flows.

### D. Subscription & Billing

- Subscription plans, metered billing, coupon rules, proration logic.
- Integrate recurring payments and invoice generation.

### E. Admin Dashboard & Ops Tools

- Admin UI: user management, order management, refunds, fraud review.
- Ops tools: replay webhooks, message broker dashboards, task queues monitor.

### F. Refunds & Chargebacks Handling

- Workflow for refunds, partial refunds, dispute handling with payment providers.
- Reconciliation jobs and finance reports.

### G. Observability Enhancements

- Business metrics (conversion, AOV, churn) in dashboards.
- Synthetic monitoring (uptime checks) & RUM (Real User Monitoring).

### H. Data Governance & Privacy

- PII masking, data retention policies, right-to-be-forgotten workflows.
- Data access governance (who can query what) + audit logs for access.

### I. Cost Optimization

- Autoscaling policies tuned for cost vs. performance.
- Spot/preemptible instances for non‑critical workloads (batch, analytics).
- Storage lifecycle policies (S3 infrequent access/Glacier).

### J. Extensibility & Integrations

- Plugin system / webhooks for merchant extensions.
- API rate limits and tiered API keys for partners.

### K. Operational Automation

- Automated runbooks for common incidents (DB failover, payment outage).
- Self‑healing jobs (reconcile queues, restart unhealthy pods).

---

## 16. Appendix — pattern & decisions

- **Why Kafka?**: high throughput event streaming, replays, analytics pipeline
- **Why CQRS?**: decouple heavy read workloads (search/analytics) from transactional writes
- **Why service mesh?**: observability, secure mTLS, traffic control
