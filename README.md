# Serverless Contact Form with DynamoDB & Least-Privilege IAM

A serverless contact form backend built on **AWS Lambda**, **Amazon API Gateway**, and **Amazon DynamoDB**, with input validation, structured HTTP error responses, and least-privilege IAM permissions.

## Architecture & Data Flow

```text
[Frontend Contact Form (Browser)]
              │
              ▼  HTTPS POST (JSON: name, email, message)
[Amazon API Gateway]
              │
              ▼  Lambda Integration
[AWS Lambda: contact-form-handler (Python)]
              │
              ├── 1. Parse & validate inputs (400 on invalid input)
              ├── 2. Generate UUIDv4 `id` and UTC `createdAt` timestamp
              ├── 3. Write item via boto3 `put_item` (500 on failure)
              │
              ▼  IAM Role (dynamodb:PutItem on contact-messages ARN only)
[Amazon DynamoDB: contact-messages]
```

### How Data Flows End-to-End
1. **Form Submission:** A visitor fills out **Name**, **Email**, and **Message** on the website and submits the form.
2. **API Routing:** The frontend sends a `POST` request with a JSON payload to the Amazon API Gateway endpoint, which invokes the `contact-form-handler` Lambda function.
3. **Validation & Enrichment:** Lambda parses the payload, trims whitespace, checks that all fields are non-empty, validates the email format, enforces a maximum message length, and attaches a unique `uuid4` `id` along with an ISO-8601 UTC `createdAt` timestamp.
4. **Persistence:** Using `boto3`, Lambda calls `put_item` on the `contact-messages` DynamoDB table (partition key: `id`, string; billing mode: on-demand).
5. **Response & UI Feedback:** Lambda returns `201` on success, `400` with a clear validation message on bad input, or `500` with a friendly fallback message if DynamoDB fails—and the frontend displays the response status directly to the user.

## DynamoDB Schema (`contact-messages`)

- **Table name:** `contact-messages`
- **Partition key:** `id` (`String`, generated via `uuid4`)
- **Capacity mode:** On-demand
- **Item attributes:**
  - `id` (`S`): Unique message identifier
  - `name` (`S`): Sender name
  - `email` (`S`): Sender email address
  - `message` (`S`): Message body
  - `createdAt` (`S`): UTC timestamp in ISO-8601 format

## IAM Least-Privilege Policy

The Lambda execution role is scoped to allow only `dynamodb:PutItem` on the `contact-messages` table ARN (rather than `*` across all DynamoDB tables):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "AllowPutItemOnContactMessagesOnly",
      "Effect": "Allow",
      "Action": "dynamodb:PutItem",
      "Resource": "arn:aws:dynamodb:<REGION>:<ACCOUNT_ID>:table/contact-messages"
    }
  ]
}
```

## Verification & Testing

- **Missing permissions check:** Testing before attaching `dynamodb:PutItem` surfaces `AccessDeniedException` in CloudWatch Logs (`/aws/lambda/contact-form-handler`).
- **Validation (`400`):** Empty fields, invalid email addresses, or overly long messages return `400` with a descriptive JSON error shown in the form UI.
- **Database failure (`500`):** Errors during `put_item` are caught in `try/except`, logged in CloudWatch, and returned as a friendly `500` response.
- **Database check:** Valid submissions create new items visible in **DynamoDB -> Tables -> contact-messages -> Explore table items**.
