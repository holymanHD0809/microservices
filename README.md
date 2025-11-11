# Microservices E-commerce — Production-Ready Boilerplate

This repository is a production-ready boilerplate implementing the project brief in `research/brief.txt`. It provides:
- API Gateway (Nginx)
- Core microservices (Node.js TypeScript): user, product, cart, order, payment, notification, analytics
- Containerization (Dockerfiles), local orchestration (docker-compose)
- Kubernetes manifests (Deployments, Services, HPA, Ingress)
- CI (GitHub Actions) to build container images

## Quick start (local)

1) Prerequisites: Docker, Docker Compose v2
2) Start stack:

```bash
docker compose up -d --build
```

3) Health checks:
- API Gateway: http://localhost:8080/health
- Example service (user-service): http://localhost:3001/health

## Project layout

```
services/
  api-gateway/
  user-service/
  product-service/
  cart-service/
  order-service/
  payment-service/
  notification-service/
  analytics-service/
infra/
  k8s/
    namespaces/
    deployments/
    services/
    ingress/
    hpa/
ci/
  github-actions/
docs/
  architecture.md
docker-compose.yml
```

## Notes
- Each service is a minimal Node.js TypeScript HTTP service with health/readiness endpoints.
- Production considerations: HPA, resource limits, liveness/readiness probes, secrets management, and PCI-DSS controls for Payment flow.


