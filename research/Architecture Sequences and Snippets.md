# Sequence Diagrams & Code Snippets — E-commerce Microservices Platform

This document contains all **Mermaid sequence diagrams** and **representative code snippets** extracted from the main architecture specification.

---

## 1. Multi-Tenancy Request Flow

```mermaid
sequenceDiagram
    participant User
    participant API_Gateway
    participant Auth_Service
    participant Tenant_Service
    participant DB

    User->>API_Gateway: Request with tenant header
    API_Gateway->>Auth_Service: Validate token & tenant scope
    Auth_Service-->>API_Gateway: Auth OK + tenant_id
    API_Gateway->>Tenant_Service: Fetch tenant config
    Tenant_Service->>DB: Query tenant schema
    DB-->>Tenant_Service: Tenant info
    Tenant_Service-->>API_Gateway: Tenant context
    API_Gateway-->>User: Response with tenant-specific data
```

**Code Snippet (NestJS middleware):**

```typescript
@Injectable()
export class TenantResolver implements NestMiddleware {
  use(req: Request, _: Response, next: NextFunction) {
    const tenantId = req.headers["x-tenant-id"];
    if (!tenantId) throw new ForbiddenException("Missing tenant ID");
    req["tenant"] = tenantId;
    next();
  }
}
```

---

## 2. Feature Flag Evaluation

```mermaid
sequenceDiagram
    participant API
    participant Feature_Service
    participant DB

    API->>Feature_Service: Check flag("newCheckout")
    Feature_Service->>DB: Get flag config
    DB-->>Feature_Service: Return rollout=30%, users=segmentA
    Feature_Service-->>API: true/false depending on user segment
```

**Code Snippet:**

```typescript
const flag = await featureService.isEnabled("newCheckout", user.id);
if (flag) {
  return newCheckoutFlow();
}
return legacyFlow();
```

---

## 3. Payment Idempotency Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Payment_Service
    participant Stripe

    Client->>API: POST /payments (idempotency-key: abc123)
    API->>Payment_Service: Process payment (key: abc123)
    Payment_Service->>DB: Check existing transaction
    alt Already processed
        DB-->>Payment_Service: Found existing
        Payment_Service-->>API: Return cached result
    else New transaction
        Payment_Service->>Stripe: Charge customer
        Stripe-->>Payment_Service: Payment success
        Payment_Service->>DB: Store transaction
        Payment_Service-->>API: Return success
    end
```

**Code Snippet:**

```typescript
async function processPayment(req) {
  const { idempotencyKey } = req.headers;
  const existing = await db.tx.findUnique({ where: { idempotencyKey } });
  if (existing) return existing;
  const charge = await stripe.charges.create(req.body);
  return db.tx.create({ data: { idempotencyKey, result: charge } });
}
```

---

## 4. Webhook Retry Mechanism

```mermaid
sequenceDiagram
    participant Payment_Service
    participant Webhook_Queue
    participant Merchant_API

    Payment_Service->>Webhook_Queue: Publish event
    Webhook_Queue->>Merchant_API: POST webhook
    alt Success
        Merchant_API-->>Webhook_Queue: 200 OK
    else Failure
        Webhook_Queue-->>Webhook_Queue: Retry (exponential backoff)
    end
```

**Code Snippet:**

```typescript
retry(async () => await axios.post(merchantUrl, event), {
  retries: 5,
  factor: 2,
  minTimeout: 1000,
});
```

---

## 5. Refunds & Chargebacks Workflow

```mermaid
sequenceDiagram
    participant Customer
    participant API
    participant Payment_Service
    participant Provider
    participant Accounting

    Customer->>API: Request refund(orderId)
    API->>Payment_Service: Validate eligibility
    Payment_Service->>Provider: Initiate refund
    Provider-->>Payment_Service: Refund confirmed
    Payment_Service->>Accounting: Update ledger
    Accounting-->>API: Refund status
    API-->>Customer: Refund processed
```

**Code Snippet:**

```typescript
const refund = await stripe.refunds.create({
  payment_intent: order.paymentIntent,
});
await ledger.recordRefund(order.id, refund.amount);
```

---

## 6. Marketplace Onboarding Flow

```mermaid
sequenceDiagram
    participant Vendor
    participant API
    participant KYC_Service
    participant DB

    Vendor->>API: Submit registration
    API->>KYC_Service: Verify identity
    KYC_Service-->>API: Verified / Rejected
    API->>DB: Create vendor record
    API-->>Vendor: Onboarding complete
```

**Code Snippet:**

```typescript
const result = await kybClient.verify(vendor.kycData);
if (result.status !== "verified") throw new Error("KYC failed");
await db.vendor.create({ data: vendor });
```

---

## 7. Admin Ops — Replay Failed Event

```mermaid
sequenceDiagram
    participant Admin
    participant Ops_UI
    participant Message_Queue
    participant Target_Service

    Admin->>Ops_UI: Trigger replay(eventId)
    Ops_UI->>Message_Queue: Publish event
    Message_Queue->>Target_Service: Process event
    Target_Service-->>Ops_UI: Success log
```

**Code Snippet:**

```typescript
await kafka.producer.send({
  topic: "event-replay",
  messages: [{ key: eventId, value: eventPayload }],
});
```

---

## 8. Observability Instrumentation

```typescript
import { Histogram, Registry } from "prom-client";

const latency = new Histogram({
  name: "http_request_duration_seconds",
  help: "Request latency",
  labelNames: ["method", "route", "status_code"],
});

app.use((req, res, next) => {
  const end = latency.startTimer({ method: req.method, route: req.path });
  res.on("finish", () => end({ status_code: res.statusCode }));
  next();
});
```
