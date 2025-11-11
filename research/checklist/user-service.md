### Checklist PCI-DSS v4.0 — User Service

- **Phạm vi & dữ liệu**
  - [ ] Không lưu/nhận PAN/SAD; chỉ xử lý PII người dùng
  - [ ] Data classification: PII vs non-PII; retention + DSR (GDPR) tách PCI

- **Xác thực & ủy quyền**
  - [ ] OIDC/OAuth2; mật khẩu được băm (Argon2/bcrypt), MFA cho admin
  - [ ] RBAC/ABAC tối thiểu quyền; session/token TTL ngắn, refresh rotation

- **Secrets & cấu hình**
  - [ ] Secrets trong vault; rotate theo lịch; không hard-code secrets
  - [ ] mTLS service-to-service; TLS 1.2+ cho external

- **Input/Output & privacy**
  - [ ] Validation theo schema; rate limit đăng nhập/OTP
  - [ ] Logs không chứa PAN/SAD/OTP; mask email/phone khi cần

- **SDLC & phụ thuộc**
  - [ ] SAST/DAST, dependency scanning, SBOM; chặn CVE cao
  - [ ] Code review 2 mắt; test cho auth flows và lockout

- **Hạ tầng & giám sát**
  - [ ] Hardened images; no root; read-only FS; NetworkPolicy tối thiểu
  - [ ] Centralized logging; alerts cho login failure/burst/enum

### Mapping PCI → Implementation → Evidence
- Req 7/8: RBAC, MFA, password policy → exports RBAC, IdP policy, logs
- Req 10: Audit logs, time sync → mẫu log, NTP, immutable store
- Req 6: SDLC bảo mật → CI pipeline, scan reports, PR approvals


