### Checklist PCI-DSS v4.0 dành riêng cho Payment Service

- **Phạm vi & dữ liệu nhạy cảm**

  - [ ] Xác định có xử lý/lưu trữ/ truyền PAN/SAD không; nếu không, dùng token hóa của PSP
  - [ ] Tài liệu sơ đồ luồng dữ liệu: điểm vào/ra PAN, token, mã hóa
  - [ ] Tách Payment Service khỏi vùng không CDE bằng segmentation rõ ràng
  - [ ] Chính sách giữ dữ liệu: xóa PAN/SAD; chỉ giữ token/last4 khi cần

- **Kiến trúc mạng & truyền thông**

  - [ ] TLS 1.2+ mọi kết nối, cấm TLS yếu/cipher suite không an toàn
  - [ ] Mutual TLS hoặc ký HMAC khi gọi PSP/processor
  - [ ] WAF/Layer-7 filtering trước API thanh toán
  - [ ] Rate limiting, idempotency key cho API thanh toán

- **Quản lý khóa & mã hóa (nếu chạm PAN)**

  - [ ] Mã hóa PAN at rest (AES‑256), ở transit (TLS), masking khi hiển thị
  - [ ] HSM/KMS cho sinh/luu/rotate key; tách DEK/KEK, rotate định kỳ
  - [ ] Dual control/split knowledge cho thao tác khóa
  - [ ] Không ghi log dữ liệu nhạy cảm; test redaction ở mọi log sink

- **Truy cập & nhận thực**

  - [ ] MFA cho admin và truy cập CDE
  - [ ] RBAC: least privilege, no shared accounts
  - [ ] Tách tài khoản dịch vụ; secret trong vault, rotate tự động
  - [ ] Session hardening: timeout, secure cookies, fail-closed

- **Phát triển an toàn (SDLC)**

  - [ ] Coding theo OWASP ASVS/Top 10; cấm lưu PAN trong code/tests
  - [ ] SAST/DAST/Dependency scan bắt buộc CI; chặn build khi có CVE cao
  - [ ] Code review 2 mắt; ký/trace build artifacts (SBOM)
  - [ ] Kiểm thử unit/integration cho masking, idempotency, rollback

- **Container/Kubernetes (nếu dùng)**

  - [ ] Base image tối giản, ký image; policy chỉ chạy image đã ký
  - [ ] Pod Security/PSP tương đương: no root, read‑only FS
  - [ ] NetworkPolicy: chỉ mở egress/ingress cần thiết (PSP/DB/WAF)
  - [ ] Runtime security (Falco/eBPF) và Admission control

- **Giám sát, log & FIM**

  - [ ] Centralized logging, time sync NTP; bảo vệ tính toàn vẹn log
  - [ ] File Integrity Monitoring trên binaries/config nhạy cảm
  - [ ] Alerting cho auth failure, anomaly, WAF/IDS events
  - [ ] Lưu audit trail ≥12 tháng (≥3 tháng online)

- **Quản lý lỗ hổng**

  - [ ] ASV scan bên ngoài hàng quý và sau thay đổi lớn
  - [ ] Internal vuln scan hàng tháng; patch OS/runtime ≤30 ngày (crit)
  - [ ] Pen test ít nhất hàng năm hoặc sau thay đổi đáng kể
  - [ ] Theo dõi CVE cho dependencies/containers/K8s

- **Cấu hình hệ thống**

  - [ ] Hardening OS (CIS), disable services/ports dư thừa
  - [ ] Thiết lập bảo vệ DB: at-rest encryption, TDE, access control chặt
  - [ ] Backup mã hóa, test khôi phục định kỳ
  - [ ] Tách môi trường Dev/Test/Prod; cấm dữ liệu thật ở non‑prod

- **Quy trình, chính sách, đào tạo**

  - [ ] IRP: quy trình ứng phó sự cố liên quan dữ liệu thẻ (vai trò, RTO/RPO)
  - [ ] Quy trình thay đổi (change management) có phê duyệt và rollback
  - [ ] Đào tạo PCI cho dev/ops/analyst hàng năm
  - [ ] Thỏa thuận với PSP/đối tác: phân định trách nhiệm PCI, AOC/SAQ

- **API thanh toán cụ thể**

  - [ ] Chuẩn hóa request/response; không echo PAN; chỉ trả token/last4
  - [ ] Idempotent POST /payments với Idempotency-Key
  - [ ] Webhook từ PSP: mTLS, verify signature, replay protection
  - [ ] 3DS/SCA tích hợp khi yêu cầu; không tự xử lý nếu không cần

- **Dữ liệu & retention**

  - [ ] Data classification: PAN, token, PII; cờ “restricted”
  - [ ] Purge jobs tự động theo chính sách retention
  - [ ] Tests đảm bảo không có PAN trong logs, events, analytics

- **Phạm vi tuân thủ & tài liệu**
  - [ ] Xác định SAQ (ưu tiên SAQ A‑EP nếu không lưu PAN; SAQ D nếu có)
  - [ ] Network diagram, data-flow diagram, inventory tài sản trong CDE
  - [ ] Danh mục controls mapping PCI Req 1‑12 → implementation evidence
  - [ ] Thu thập AOC/ASV reports/pen test reports cập nhật

### Evidence cần chuẩn bị cho audit

- [ ] Sơ đồ mạng và luồng dữ liệu của `Payment Service`
- [ ] Cấu hình WAF, NetworkPolicy/Firewall, TLS config, cipher list
- [ ] Logs mask PAN, chính sách retention, mẫu log và truy vết
- [ ] Kế hoạch/biên bản key rotation, KMS/HSM policies
- [ ] CI/CD pipelines: SAST/DAST reports, SBOM, policy gates
- [ ] Vulnerability scans (internal + ASV) và biên bản khắc phục
- [ ] Pen test report mới nhất và remediation
- [ ] IRP, runbook, các bài diễn tập và kết quả
- [ ] AOC của PSP, hợp đồng và phân định trách nhiệm
- [ ] Training records, chính sách truy cập, RBAC review định kỳ

### Quick wins (ưu tiên nếu chưa có)

- [ ] Loại bỏ mọi lưu trữ PAN; dùng token PSP
- [ ] Bật TLS mTLS với PSP, khóa cipher yếu
- [ ] Chặn log PAN; thêm test redaction tự động
- [ ] Bật rate limit + idempotency cho API thanh toán
- [ ] Thiết lập ASV scan và lên lịch hàng quý

Nếu bạn chia sẻ kiến trúc hiện tại của `Payment Service` (có lưu PAN không, hạ tầng chạy ở đâu, PSP nào), mình sẽ tùy biến checklist này chi tiết theo phạm vi SAQ phù hợp và tạo mapping controls→evidence cụ thể.

- Tóm lại: Mình đã cung cấp checklist PCI-DSS v4.0 thực hành cho `Payment Service`, ưu tiên loại bỏ lưu PAN, mã hóa, RBAC/MFA, WAF, scan/pen test, và bộ evidence cần có để sẵn sàng audit.
