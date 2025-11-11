# Architecture Overview

This boilerplate follows the research brief. Key points:
- API Gateway (Nginx) fronting microservices
- Stateless services (Node.js TypeScript) with health/readiness endpoints
- Dockerized services; docker-compose for local development
- Kubernetes manifests with HPA, resource limits, Ingress example
- CI to build container images

Service list:
- user-service, product-service, cart-service, order-service, payment-service, notification-service, analytics-service

Security & compliance:
- TLS termination at edge (production)
- Secrets via platform vault (out of scope for boilerplate)
- PCI-DSS practices applied to payment-service in app design


