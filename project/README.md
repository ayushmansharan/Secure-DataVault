# DataTrust Vault - Privacy-First Data Platform

[![Security](https://img.shields.io/badge/Security-GDPR%20%7C%20DPDP-green)](https://gdpr.eu/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen)](https://github.com/your-org/datatrust-vault)

**Production-ready, horizontally scalable privacy platform built for billions of users with enterprise-grade security and complete GDPR/DPDP compliance.**

## 🏗️ Architecture Overview

DataTrust Vault is designed as a secure, cloud-native platform with zero-trust architecture:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web Vault     │    │  Admin Console  │    │     SDK/API     │
│   (Next.js)     │    │   (Next.js)     │    │  (TypeScript)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
              ┌─────────────────────────────────┐
              │         API Gateway             │
              │          (Kong)                 │
              └─────────────────────────────────┘
                                 │
        ┌────────────────────────┼────────────────────────┐
        │                       │                       │
┌───────▼─────┐      ┌──────────▼──────┐      ┌─────────▼─────┐
│ Identity    │      │    Vault        │      │    Consent    │
│ Service     │      │   Service       │      │   Service     │
│ (NestJS)    │      │  (NestJS)       │      │  (NestJS)     │
└─────────────┘      └─────────────────┘      └───────────────┘
        │                       │                       │
        └───────────────────────┼───────────────────────┘
                                │
              ┌─────────────────────────────────┐
              │         Data Layer              │
              │ Aurora PG │  S3   │   Kafka    │
              │  (Citus)  │ (KMS) │   (MSK)    │
              └─────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18.17.0+
- Docker & Docker Compose
- AWS CLI configured
- Terraform 1.0+
- kubectl

### Local Development Setup

```bash
# Clone the repository
git clone https://github.com/your-org/datatrust-vault.git
cd datatrust-vault

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local
# Edit .env.local with your configuration

# Start local infrastructure
npm run docker:up

# Run database migrations
npm run db:migrate

# Start all services in development mode
npm run dev
```

### Service URLs (Local Development)

- **Web Vault**: http://localhost:3000
- **Admin Console**: http://localhost:3002  
- **Vault Service API**: http://localhost:3001
- **Identity Service API**: http://localhost:3003
- **Consent Service API**: http://localhost:3004
- **Audit Service API**: http://localhost:3005

## 📦 Project Structure

```
datatrust-vault/
├── apps/
│   ├── web-vault/              # User-facing application
│   └── admin-console/          # Administrative interface
├── services/
│   ├── identity-svc/           # OAuth2/JWT authentication
│   ├── vault-svc/              # Encrypted data storage
│   ├── consent-svc/            # GDPR consent management
│   └── audit-svc/              # Immutable audit logging
├── packages/
│   └── sdk/                    # Auto-generated TypeScript/Python SDK
├── infra/
│   └── terraform/              # AWS infrastructure as code
├── tests/
│   ├── e2e/                    # Cypress end-to-end tests
│   ├── load/                   # k6 load testing scripts
│   └── security/               # Security test suites
└── docs/                       # Documentation and API specs
```

## 🔐 Security Features

### **Zero-Trust Architecture**
- End-to-end TLS 1.3 encryption
- mTLS between microservices
- JWT-based authentication with short-lived tokens
- Role-based access control (RBAC)

### **Envelope Encryption**
- AWS KMS for master key management
- Per-user Data Encryption Keys (DEK)
- AES-256-GCM for symmetric encryption
- Automatic key rotation every 90 days

### **Data Protection**
- Immutable audit trails in ScyllaDB
- Soft deletion with cryptographic erasure
- Data classification and tagging
- Automated retention policies

## 🌐 Compliance & Privacy

### **GDPR Compliance**
- ✅ Right to Access (Article 15)
- ✅ Right to Rectification (Article 16)
- ✅ Right to Erasure (Article 17)
- ✅ Right to Data Portability (Article 20)
- ✅ Privacy by Design (Article 25)
- ✅ Data Protection Impact Assessment (Article 35)

### **DPDP Act 2023 (India)**
- ✅ Data Principal Rights (Section 11)
- ✅ Consent Management (Section 7)
- ✅ Data Breach Notification (Section 25)
- ✅ Cross-border Transfer Restrictions (Section 16)

### **Additional Standards**
- SOC 2 Type II controls
- ISO 27001 security framework
- NIST Cybersecurity Framework
- OWASP security guidelines

## 🏭 Production Deployment

### **AWS Infrastructure**

Deploy the complete infrastructure with Terraform:

```bash
cd infra/terraform

# Initialize Terraform
terraform init

# Plan the deployment
terraform plan -var="environment=production" \
  -var="database_password=your-secure-password"

# Apply the infrastructure
terraform apply
```

### **Kubernetes Deployment**

```bash
# Configure kubectl
aws eks update-kubeconfig --name datatrust-vault-cluster

# Deploy applications
kubectl apply -f k8s/

# Verify deployment
kubectl get pods -n datatrust-vault
```

### **CI/CD Pipeline**

Our GitHub Actions pipeline automatically:

1. **Build & Test**: Runs unit tests, integration tests, and security scans
2. **Docker Build**: Creates optimized container images
3. **Security Scan**: Trivy and Snyk vulnerability scanning
4. **Infrastructure**: Terraform plan and apply
5. **Deploy**: Blue-green deployment to EKS
6. **Monitoring**: Sets up Grafana dashboards and alerts

## 📊 Scalability Targets

| Metric | Target | Implementation |
|--------|---------|----------------|
| **Concurrent Users** | 10M+ | Horizontal pod autoscaling |
| **API Throughput** | 50K RPS | Load balancing + caching |
| **Data Storage** | Petabyte-scale | S3 with intelligent tiering |
| **Database** | Billion+ records | Citus-sharded PostgreSQL |
| **Global Latency** | <100ms p99 | Multi-region deployment |
| **Availability** | 99.99% SLA | Multi-AZ with auto-failover |

## 🔧 Development Tools

### **Available Scripts**

```bash
# Development
npm run dev                    # Start all services in dev mode
npm run build                  # Build all applications
npm run test                   # Run all tests
npm run lint                   # Lint all code

# Infrastructure
npm run infra:plan             # Terraform plan
npm run infra:apply            # Terraform apply
npm run docker:up              # Start local infrastructure

# Testing
npm run test:e2e               # Cypress end-to-end tests
npm run test:load              # k6 load testing
npm run k6:load-test           # API load testing

# Database
npm run db:migrate             # Run Prisma migrations
npm run db:generate            # Generate Prisma client
npm run db:seed                # Seed test data
```

### **API Documentation**

- **Swagger UI**: http://localhost:3001/api (Vault Service)
- **OpenAPI Spec**: Available at `/api-json` endpoints
- **Postman Collection**: `docs/postman/DataTrust-Vault.postman_collection.json`

## 🧪 Testing Strategy

### **Test Coverage Requirements**
- **Backend Services**: ≥95% code coverage
- **Frontend Components**: ≥90% code coverage
- **Integration Tests**: All critical user journeys
- **Load Tests**: 10x expected traffic capacity

### **Security Testing**
- **OWASP ZAP**: Automated security scanning
- **Dependency Scanning**: Snyk and Trivy
- **Infrastructure Testing**: Checkov and tfsec
- **Penetration Testing**: Quarterly professional audits

## 🔍 Monitoring & Observability

### **Metrics & Alerting**
- **Prometheus**: Metrics collection
- **Grafana**: Dashboards and visualization
- **AlertManager**: Incident management
- **PagerDuty**: On-call escalation

### **Logging & Tracing**
- **ELK Stack**: Centralized logging
- **OpenTelemetry**: Distributed tracing
- **AWS CloudWatch**: Infrastructure monitoring
- **Jaeger**: Request tracing

### **Key Performance Indicators**
- API response times (p50, p95, p99)
- Error rates and success ratios
- Database query performance
- Security event monitoring
- Compliance audit metrics

## 📚 Documentation

- [**API Reference**](docs/api/) - Complete API documentation
- [**Architecture Guide**](docs/architecture/) - System design and patterns
- [**Security Manual**](docs/security/) - Security controls and procedures
- [**Compliance Guide**](docs/compliance/) - GDPR/DPDP implementation
- [**Deployment Guide**](docs/deployment/) - Production deployment procedures
- [**Developer Guide**](docs/development/) - Development environment setup

## 🤝 Contributing

We welcome contributions! Please read our [Contributing Guide](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md).

### **Development Workflow**

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes with tests
4. Ensure all tests pass (`npm run test`)
5. Run security scans (`npm run security:scan`)
6. Commit your changes (`git commit -m 'Add amazing feature'`)
7. Push to the branch (`git push origin feature/amazing-feature`)
8. Open a Pull Request

## 🆘 Support & Community

- **Documentation**: [docs.datatrust-vault.com](https://docs.datatrust-vault.com)
- **Discord Community**: [discord.gg/datatrust](https://discord.gg/datatrust)
- **Stack Overflow**: Tag `datatrust-vault`
- **Email Support**: support@datatrust-vault.com

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

Built with enterprise-grade technologies:

- **Frontend**: Next.js, React, Tailwind CSS, shadcn/ui
- **Backend**: NestJS, Prisma, PostgreSQL, Redis
- **Infrastructure**: AWS, Terraform, Kubernetes, Docker
- **Monitoring**: Prometheus, Grafana, OpenTelemetry
- **Security**: AWS KMS, Vault, Istio Service Mesh

---

**DataTrust Vault** - *Your Data, Your Control* 🔐

For production deployment support and enterprise licensing, contact us at [enterprise@datatrust-vault.com](mailto:enterprise@datatrust-vault.com).