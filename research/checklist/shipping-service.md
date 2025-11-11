### Checklist PCI-DSS v4.0 — Shipping Service

- **Phạm vi**
  - [ ] Không xử lý PAN/SAD; chỉ addresses, tracking; PII tối thiểu

- **Tích hợp carriers**
  - [ ] API keys trong vault; rotate; TLS 1.2+; IP allowlist nếu hỗ trợ
  - [ ] Rate limit, retry/backoff; idempotency cho label/fulfillment

- **Dữ liệu & privacy**
  - [ ] Encrypt at rest; masking địa chỉ trong logs/notifications
  - [ ] Retention phù hợp (chỉ giữ cho vận đơn cần thiết)

- **Quan sát & SDLC**
  - [ ] Logs không chứa PAN; metrics cho fulfillment latency/failures
  - [ ] SAST/DAST; dependency scans; IaC cho routes/SG

### Mapping PCI → Implementation → Evidence
- Req 4/10: TLS + logging → TLS configs, log samples
- Req 6/11: SDLC + scans → pipeline logs, reports


