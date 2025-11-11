### Checklist PCI-DSS v4.0 — Cart Service

- **Phạm vi & dữ liệu**
  - [ ] Không lưu PAN/SAD trong cart; chỉ product refs, qty, pricing
  - [ ] Session store (Redis) không chứa dữ liệu thẻ; TTL hợp lý

- **Bảo mật**
  - [ ] Auth bắt buộc cho cart gắn user; guest carts có token ngẫu nhiên
  - [ ] Rate limit thao tác cart; chống abuse/price tampering

- **Dữ liệu & logs**
  - [ ] Không log item payload chứa PAN; DLP regex trên ingress/log pipelines
  - [ ] At-rest encryption cho Redis/disk; network encryption

- **SDLC & quan sát**
  - [ ] Tests cho idempotency hành vi merge cart
  - [ ] Metrics: add/remove rate, error rate; alerts bất thường

### Mapping PCI → Implementation → Evidence
- Req 4/10: TLS + log integrity → TLS configs, log samples (mask), retention
- Req 6/11: SDLC + scans → CI results, dependency scans, pen test scope


