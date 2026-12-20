# CloudFolio — Serverless AWS Portfolio

A cloud-hosted personal portfolio built with static front-end assets on Amazon S3, delivered securely over HTTPS via Amazon CloudFront, integrated with a serverless contact form (API Gateway, AWS Lambda, and DynamoDB), and automatically deployed through GitHub Actions using least-privilege IAM.

- **Live Site (HTTPS):** https://d2b7160o2kwuol.cloudfront.net
- **AWS Region:** `ap-southeast-2`

---

## Architecture

```text
User Browser
    │
    ├── GET / (HTTPS) ──► Amazon CloudFront (E3PN0RWFOBI4A3)
    │                            │
    │                            ▼
    │                     Amazon S3 Bucket
    │                (ashwitha-portfolio-2026)
    │
    └── POST / (JSON) ──► Amazon API Gateway HTTP API
                           (contact-form-api / tl9rhhq5ml)
                                 │
                                 ▼
                          AWS Lambda (Python)
                                 │
                                 ▼
                          Amazon DynamoDB
