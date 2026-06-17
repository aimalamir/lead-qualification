# GEO Visibility Platform - Backend Specification (Phase 1)

## Objective

Build the backend foundation for the GEO Visibility platform.

The backend is responsible for:

* Lead creation
* Lead retrieval
* Chat message storage
* Qualification data storage
* AI workflow preparation

This phase DOES NOT include:

* OpenAI integration
* Lead scoring
* AI insights
* Authentication
* Dashboard analytics

---

# Tech Stack

## API Framework

FastAPI

## Database

PostgreSQL

## ORM

SQLAlchemy 2.0

## Migrations

Alembic

## Validation

Pydantic

## Dependency Management

uv

or

pip + virtualenv

---

# Project Structure

backend/

```text
app/
│
├── api/
│   ├── routes/
│   │   ├── leads.py
│   │   ├── chat.py
│   │   └── health.py
│
├── core/
│   ├── config.py
│   └── database.py
│
├── models/
│   ├── lead.py
│   ├── message.py
│   └── qualification.py
│
├── schemas/
│   ├── lead.py
│   ├── message.py
│   └── qualification.py
│
├── services/
│
├── repositories/
│
├── main.py
│
alembic/
│
.env
```

---

# Database Design

## leads

Stores initial audit submissions.

Fields:

```sql
id UUID PRIMARY KEY

company_name VARCHAR(255)

website VARCHAR(500)

industry VARCHAR(255)

company_size VARCHAR(100)

primary_service VARCHAR(255)

marketing_challenge TEXT

created_at TIMESTAMP
```

---

## messages

Stores AI discovery chat.

Fields:

```sql
id UUID PRIMARY KEY

lead_id UUID

role VARCHAR(50)

content TEXT

created_at TIMESTAMP
```

Role values:

```text
user
assistant
```

---

## qualifications

Stores extracted business information.

Fields:

```sql
id UUID PRIMARY KEY

lead_id UUID

seo_maturity VARCHAR(50)

content_maturity VARCHAR(50)

authority_level VARCHAR(50)

marketing_budget VARCHAR(100)

notes TEXT

created_at TIMESTAMP
```

---

# API Endpoints

## Health Check

GET /api/health

Response:

```json
{
  "status": "ok"
}
```

---

## Create Lead

POST /api/leads

Request:

```json
{
  "company_name": "ABC Logistics",
  "website": "https://abclogistics.com",
  "industry": "Logistics",
  "company_size": "20-50",
  "primary_service": "Freight Forwarding",
  "marketing_challenge": "Generating qualified leads"
}
```

Response:

```json
{
  "id": "uuid",
  "success": true
}
```

Purpose:

Create a lead after audit form submission.

---

## Get Lead

GET /api/leads/{lead_id}

Response:

```json
{
  "id": "uuid",
  "company_name": "ABC Logistics"
}
```

---

## Store Chat Message

POST /api/chat/{lead_id}

Request:

```json
{
  "role": "user",
  "content": "Most customers find us through referrals."
}
```

Response:

```json
{
  "success": true
}
```

Purpose:

Persist conversation history.

---

## Get Chat History

GET /api/chat/{lead_id}

Response:

```json
[
  {
    "role": "assistant",
    "content": "How do customers currently find your business?"
  },
  {
    "role": "user",
    "content": "Mostly referrals."
  }
]
```

---

# Frontend Integration Flow

## Audit Form

User submits:

```text
Company Name
Website
Industry
Company Size
Primary Service
Marketing Challenge
```

Frontend calls:

```http
POST /api/leads
```

Backend returns:

```json
{
  "id": "lead_uuid"
}
```

Frontend redirects:

```text
/chat/lead_uuid
```

---

## Chat Flow

User opens:

```text
/chat/[leadId]
```

Frontend:

```http
GET /api/chat/{lead_id}
```

Displays conversation.

User sends message.

Frontend:

```http
POST /api/chat/{lead_id}
```

Stores message.

---

# Environment Variables

Required:

```env
DATABASE_URL=

POSTGRES_USER=
POSTGRES_PASSWORD=
POSTGRES_DB=
```

Future:

```env
OPENAI_API_KEY=
```

Do not implement OpenAI yet.

---

# Development Milestone

Backend Phase 1 is complete when:

* FastAPI starts successfully
* PostgreSQL connects successfully
* Leads can be created
* Leads are stored in database
* Chat messages can be stored
* Chat history can be retrieved
* Frontend can redirect using lead id

At this point the application flow should be:

Landing Page
→ Audit Form
→ Lead Created
→ Chat Page
→ Messages Stored

Only after this milestone should AI integration begin.
