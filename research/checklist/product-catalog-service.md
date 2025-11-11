### Checklist PCI-DSS v4.0 — Product Catalog Service

- **Phạm vi**
  - [ ] Không chạm PAN/SAD; chỉ dữ liệu sản phẩm (public/merchant)
  - [ ] Chặn mọi log/analytics chứa input nghi là PAN (DLP regex)

- **Bảo mật API**
  - [ ] Auth bắt buộc cho thay đổi dữ liệu; read public có rate limit
  - [ ] Input validation, pagination/filters safe, chống injection

- **Hạ tầng & dữ liệu**
  - [ ] DB at-rest encryption; least privilege DB user
  - [ ] Backups mã hóa; test khôi phục

- **SDLC & quan sát**
  - [ ] SAST/DAST, dependency scan; IaC cho schema/index
  - [ ] Centralized logs (không PII/PAN), metrics, alerts 5xx spikes

### Mapping PCI → Implementation → Evidence
- Req 1/2: Network controls, hardening → SG/NP manifests, CIS baseline
- Req 3/4: Encryption at rest/in transit → DB TDE/KMS, TLS configs
- Req 10/11: Logging/vuln scans → log samples, scan reports


