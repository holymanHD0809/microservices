### Checklist PCI-DSS v4.0 — Order Service

- **Phạm vi & dữ liệu**
  - [ ] Không lưu PAN/SAD; chỉ lưu token/payment_reference/last4 nếu cần
  - [ ] Order events/audit logs không chứa PAN

- **Luồng nghiệp vụ**
  - [ ] Idempotency create/update/cancel; saga/compensation an toàn
  - [ ] Validate state machine transitions; chống replay/duplicate

- **Tích hợp Payment**
  - [ ] Chỉ nhận token từ Payment Service/PSP; verify signature
  - [ ] Webhook events qua MQ; verify source, chống replay

- **Bảo mật & hạ tầng**
  - [ ] RBAC cho thao tác admin (refund/cancel); MFA cho admin UI
  - [ ] Encrypt at rest cho DB; least privilege; backup & restore test

- **Giám sát**
  - [ ] Tracing cross-service; metrics: success rate, latency, compensation rate

### Mapping PCI → Implementation → Evidence
- Req 3/4: No PAN at rest; TLS everywhere → thiết kế, TLS configs
- Req 7/8/10: RBAC/MFA/logs → RBAC exports, IdP policy, log samples


