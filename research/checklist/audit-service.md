### Checklist PCI-DSS v4.0 — Audit Service

- **Phạm vi & vai trò**
  - [ ] Không lưu PAN/SAD; chỉ lưu audit events đã được redacted
  - [ ] Bất biến/tính toàn vẹn: append-only, immutability (WORM/Hash chain)

- **Bảo mật & truy cập**
  - [ ] RBAC chặt; chỉ đọc cho phần lớn; ghi qua service accounts
  - [ ] MFA cho truy cập quản trị; mTLS giữa producers↔audit store

- **Lưu trữ & retention**
  - [ ] Encrypt at rest; KMS/HSM; rotation keys
  - [ ] Retention ≥12 tháng (≥3 tháng online); purge theo chính sách

- **Tính toàn vẹn & chứng cứ**
  - [ ] Time sync (NTP); ký sự kiện hoặc Merkle/chain hash
  - [ ] FIM cho configs/binaries; tamper-evident storage

- **SDLC & quan sát**
  - [ ] SAST/DAST; dependency scans; IaC cho buckets/indexes
  - [ ] Alerts cho gián đoạn ingest, tamper signals

### Mapping PCI → Implementation → Evidence
- Req 10: Logging & integrity → mẫu event, hash-chain docs, retention configs
- Req 3/4: Encryption → KMS policies, key rotation records, TLS configs
- Req 7/8: Access controls → RBAC exports, MFA policy, access reviews


