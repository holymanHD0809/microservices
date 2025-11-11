### Checklist PCI-DSS v4.0 — Promotion Service

- **Phạm vi**
  - [ ] Không liên quan PAN/SAD; chỉ rules, coupons; rate limit redeem

- **Bảo mật API**
  - [ ] Auth cho create/update rules; audit changes
  - [ ] Input validation; chống logic abuse (stacking/overflow)

- **Dữ liệu & logs**
  - [ ] No PAN/PII trong logs; token hóa coupon nếu chứa PII merchant
  - [ ] Encrypt at rest; least privilege DB user

- **SDLC & monitoring**
  - [ ] Tests cho idempotency redeem; replay protection
  - [ ] Metrics: redemption rate anomaly; alerts

### Mapping PCI → Implementation → Evidence
- Req 6/7/10: SDLC/RBAC/logging → CI pipelines, RBAC export, log samples


