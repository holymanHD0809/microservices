### Checklist PCI-DSS v4.0 dành riêng cho API Gateway

- **Phạm vi & phân đoạn**
  - [ ] Không xử lý/lưu PAN tại Gateway; chỉ proxy/token; chặn PAN trong payload
  - [ ] Segmentation: API Gateway ở ngoài CDE hoặc boundary có WAF/IDS/IPS
  - [ ] Sơ đồ luồng dữ liệu: Client → Gateway → dịch vụ nội bộ/PSP

- **Bảo mật truyền thông**
  - [ ] TLS 1.2+ bắt buộc; tắt cipher yếu; HSTS; TLS 1.3 ưu tiên
  - [ ] mTLS giữa Gateway ↔ dịch vụ nội bộ/PSP; auto cert rotation
  - [ ] Strict SNI/ALPN; kiểm soát phiên bản TLS nội bộ; OCSP stapling

- **Quản trị & truy cập**
  - [ ] Quản trị Gateway (UI/CLI/API) có MFA, IP allowlist, RBAC tối thiểu quyền
  - [ ] Tách tài khoản người dùng/ứng dụng; secret trong vault; rotate theo lịch
  - [ ] Audit admin actions; session timeout; hardening đăng nhập

- **Chính sách Layer 7**
  - [ ] WAF trước Gateway (hoặc tích hợp) theo OWASP API Top 10
  - [ ] Rate limiting/throttling, burst control; chống DDoS/bot
  - [ ] IP allow/deny cho tuyến nhạy cảm (admin, webhooks)
  - [ ] CORS tối thiểu; chỉ origin cần thiết; cấm wildcard với credentialed requests
  - [ ] Header security: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy
  - [ ] Body size limit; request timeout; response size cap; keep-alive tuned

- **Xác thực/ủy quyền ở biên**
  - [ ] OAuth2/OIDC/JWT; verify signature/alg/exp/aud/iss/nbf
  - [ ] JWKS cache + rotation; từ chối alg none/không phù hợp
  - [ ] Mapping scope→route; ABAC/RBAC đơn giản tại Gateway nếu cần
  - [ ] Enforce hoặc pass-through Idempotency-Key cho POST thanh toán

- **Validation, DLP & redaction**
  - [ ] Schema validation (OpenAPI/JSON Schema) trước backend
  - [ ] DLP rule: phát hiện mẫu PAN/track data; chặn/ghi nhận
  - [ ] Redaction middleware: không log PAN/SAD/secret; chỉ mask last4 nếu cần
  - [ ] Response filtering: không leak stack trace/internal ids/debug info

- **Webhooks/Callouts**
  - [ ] mTLS với nguồn webhook (PSP); verify chữ ký (HMAC/RSA), nonce + replay window
  - [ ] Strict IP/cert pinning cho nguồn webhook; retry/backoff an toàn

- **Observability & tính toàn vẹn**
  - [ ] Centralized logging (không có PAN); bảo vệ tính toàn vẹn log; NTP sync
  - [ ] Metrics/SLOs/alerts: 4xx/5xx spikes, WAF blocks, auth failures, rate limit hits
  - [ ] File/Config Integrity Monitoring (FIM) cho policies, routes, certs

- **Triển khai & cấu hình**
  - [ ] IaC cho Gateway/WAF/Policies; peer review/4-eyes; drift detection
  - [ ] Môi trường tách biệt; cấm dữ liệu thật ở non‑prod
  - [ ] Zero-trust egress: chỉ mở đến dịch vụ/PSP cần thiết (NetworkPolicy/SG)

- **Vulnerabilities & kiểm thử**
  - [ ] External ASV scans hàng quý; internal scan hàng tháng
  - [ ] DAST vào các endpoint công khai; SAST cho plugins/extensions
  - [ ] Pen test định kỳ/nội bộ-hàng năm và sau thay đổi đáng kể
  - [ ] Dependency/image/OS hardened (CIS); chỉ chạy images đã ký

- **Quy trình & đào tạo**
  - [ ] Change management: phê duyệt, rollback, artifact signing/SBOM
  - [ ] Runbooks sự cố: key/cert compromise, DDoS, data exposure
  - [ ] Đào tạo PCI/OWASP API cho đội biên; review RBAC định kỳ

- **Quick wins**
  - [ ] Bật mTLS nội bộ + auto-rotation; khóa cipher yếu
  - [ ] Thêm schema validation + DLP regex chặn PAN
  - [ ] Bật rate limit/throttle + DDoS bảo vệ
  - [ ] Log redaction kiểm thử tự động trong CI
  - [ ] CORS thu hẹp + IP allowlist cho webhooks/admin

---

### Mapping PCI-DSS v4.0 controls → Implementation → Evidence

- **Req 1: Network security controls**
  - Implementation: WAF trước Gateway; NetworkPolicy/SG hạn chế egress/ingress
  - Evidence: Export WAF rules, SG/NetworkPolicy manifests, sơ đồ mạng cập nhật

- **Req 2: Secure configurations**
  - Implementation: CIS hardening cho images/OS; policy không root, read-only FS
  - Evidence: Baseline CIS, policy engine output, image signing verification

- **Req 3: Protect stored account data**
  - Implementation: Gateway không lưu PAN; chỉ token; redaction logs
  - Evidence: Policy “no PAN at rest”, mẫu log đã mask, thiết kế data-flow

- **Req 4: Cryptography over open networks**
  - Implementation: TLS 1.2+/1.3, mTLS nội bộ, cipher suites an toàn
  - Evidence: TLS config/cipher list, cert inventory/rotation logs, scan kết quả

- **Req 5: Protect systems from malware**
  - Implementation: Image scanning, registry policy, runtime security (Falco/eBPF)
  - Evidence: Scan reports, policy violations dashboard, runtime alert samples

- **Req 6: Secure software lifecycle**
  - Implementation: IaC cho Gateway/WAF; SAST/DAST; code review 2 mắt; SBOM
  - Evidence: CI pipelines, SAST/DAST reports, SBOM, PR approvals

- **Req 7: Restrict access by need to know**
  - Implementation: RBAC tối thiểu quyền; phân tách tài khoản người/ứng dụng
  - Evidence: RBAC exports, access reviews định kỳ, ticket phê duyệt

- **Req 8: Identify and authenticate users and systems**
  - Implementation: MFA quản trị; mTLS dịch vụ; JWKS rotation
  - Evidence: IdP policies, auth logs, JWKS rotation evidence

- **Req 9: Physical security**
  - Implementation: Thuộc hạ tầng cloud/DC; tham chiếu chứng nhận nhà cung cấp
  - Evidence: AOC/Attestation của cloud/DC

- **Req 10: Log and monitoring**
  - Implementation: Centralized logging, FIM cho config, alerting bất thường
  - Evidence: Mẫu log, FIM reports, alert policies và sự kiện mẫu

- **Req 11: Test security regularly**
  - Implementation: ASV quarterly, internal monthly, pen test định kỳ
  - Evidence: ASV attestation, vuln scan reports, pen test report + remediation

- **Req 12: Security policies and procedures**
  - Implementation: Change management, IRP cho biên, đào tạo PCI/OWASP API
  - Evidence: Chính sách/phê duyệt thay đổi, IRP & bài diễn tập, training records

---

### Evidence checklist nhanh
- [ ] Export cấu hình Gateway/WAF/Policies (versioned/IaC)
- [ ] Cipher list, TLS/mTLS configs, cert inventory + rotation logs
- [ ] Logs mẫu (đã mask), proof FIM, alert rules + alert samples
- [ ] SAST/DAST/Dependency scan reports, SBOM, PR reviews
- [ ] ASV reports, internal scans, pen test report + kế hoạch khắc phục
- [ ] Access/RBAC review, MFA policy, webhook signature verification

Gợi ý: Thêm link tới file kiến trúc và data‑flow trong `architecture.md` để auditor tra cứu nhanh.


