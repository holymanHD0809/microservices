### Checklist PCI-DSS v4.0 — Analytics Service

- **Phạm vi & dữ liệu**
  - [ ] Không ingest PAN/SAD; chỉ aggregate/telemetry; pseudonymize user ids
  - [ ] Event schemas có policy cấm fields nhạy cảm; DLP tại ingestion

- **Pipeline & lưu trữ**
  - [ ] Transport encryption; topic/stream ACL; at-rest encryption (KMS)
  - [ ] Data retention & deletion jobs; partitioning + masking

- **Truy cập & queries**
  - [ ] RBAC/row-level security cho kho dữ liệu; audit query logs
  - [ ] No direct access từ non‑prod tới prod datasets

- **SDLC & quan sát**
  - [ ] Tests đảm bảo không có fields nhạy cảm; schema registry validation
  - [ ] Metrics: ingestion lag, drop rates; alerts

### Mapping PCI → Implementation → Evidence
- Req 3: Bảo vệ dữ liệu tài khoản → masking/pseudonymization docs
- Req 10/11: Logging/scans → query audit logs, scan reports


