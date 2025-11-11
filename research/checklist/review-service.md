### Checklist PCI-DSS v4.0 — Review Service

- **Phạm vi**
  - [ ] Không có PAN/SAD; lọc nội dung người dùng (moderation) chống lộ dữ liệu

- **API & dữ liệu**
  - [ ] Auth cho viết/sửa/xóa; rate limit; chống spam
  - [ ] Input sanitization (XSS), escaping; pagination
  - [ ] At-rest encryption; backup mã hóa; least privilege DB user

- **Logs & privacy**
  - [ ] Không log PII nhạy cảm; opt-in cho public profile

- **SDLC & monitoring**
  - [ ] SAST/DAST; dependency scan; IaC cho indexes/TTL nếu cần
  - [ ] Alerts 5xx spikes, moderation queue backlog

### Mapping PCI → Implementation → Evidence
- Req 1/2/3: Network/config/encryption → manifests, configs, KMS
- Req 10/11: Logging/vuln scans → samples và reports


