### Checklist PCI-DSS v4.0 — Notification Service

- **Phạm vi**
  - [ ] Không chứa PAN/SAD trong message templates hoặc logs
  - [ ] Chỉ sử dụng placeholders an toàn (order_id, last4 nếu cần)

- **Bảo mật kênh gửi**
  - [ ] SMTP/SMS/Push qua TLS; API key/secret trong vault; rotate
  - [ ] Webhook callbacks verify signature/mTLS nếu có

- **Chống lộ dữ liệu**
  - [ ] Template linting: cấm fields nhạy cảm; DLP scan trước gửi
  - [ ] Log redaction; event size caps

- **SDLC & vận hành**
  - [ ] IaC cho providers; audit template changes; approvals
  - [ ] Queue retry với backoff; dead-letter monitoring

### Mapping PCI → Implementation → Evidence
- Req 3/10: Không lộ PAN trong thông điệp/logs → templates, log samples
- Req 6/12: Quy trình thay đổi, đào tạo → approvals, training records


