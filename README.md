# AI-Powered Portfolio

An interactive personal portfolio website featuring an AI-powered chatbot that can answer questions about the owner's professional journey, experience, and projects. The chatbot leverages LLMs with RAG (Retrieval Augmented Generation) to provide context-aware responses based on real portfolio data.

## 📋 Overview

This project is a full-stack web application consisting of:

- **Frontend**: Angular 21 application with a modern, responsive UI
- **Backend**: FastAPI-based REST API with AI generation capabilities
- **Data Layer**: YAML-based configuration for resume and journey data
- **Containerization**: Docker Compose for both development and production environments

## ✨ Features

- **AI Chatbot**: Ask questions about the portfolio owner's experience, projects, and career journey
- **Dynamic Resume**: Data-driven resume section populated from YAML files
- **Journey Timeline**: Interactive timeline showcasing professional and personal achievements
- **GitHub Projects**: Automatic fetching and display of GitHub repositories
- **Responsive Design**: Mobile-friendly interface with smooth animations
- **LLM Integration**: Configurable LLM backend with OpenAI-compatible API support

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Docker Compose                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────────┐         ┌─────────────────────┐   │
│  │       Frontend      │         │       Backend        │   │
│  │    (Angular + NGINX) │◄───────►│    (FastAPI)        │   │
│  │      Port: 80        │         │      Port: 8000     │   │
│  └─────────────────────┘         └─────────────────────┘   │
│                                                              │
│                                          │                   │
│                                          ▼                   │
│                                   ┌─────────────┐           │
│                                   │  LLM API    │           │
│                                   │ (Groq/etc.) │           │
│                                   └─────────────┘           │
└─────────────────────────────────────────────────────────────┘
```

### Backend (FastAPI)

- **REST API** with endpoints for:
  - `/api/v1/generate` - AI-powered response generation
  - `/api/v1/journey` - Career journey data
  - `/api/v1/resume` - Resume information
  - `/api/v1/projects` - GitHub repositories
- **RAG System**: Combines user queries with portfolio journey data
- **CORS Support**: Configurable origins for cross-origin requests
- **OpenAI-compatible**: Works with Groq, OpenRouter, and other OpenAI-compatible APIs

### Frontend (Angular)

- **Standalone Components**: Modern Angular architecture
- **Material Design**: UI components from Angular Material
- **Smooth Animations**: GSAP and Lenis for scrolling effects
- **Chat Interface**: Interactive chatbot with loading states
- **Responsive Layout**: Tailwind CSS for styling

## 📁 Project Structure

```
portfolio/
├── docker-compose.yml          # Development Docker Compose
├── docker-compose.prod.yml      # Production Docker Compose
├── .env.example                 # Environment variables template
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py              # FastAPI application entry
│       ├── router/               # API route handlers
│       │   ├── generate.py       # AI generation endpoint
│       │   ├── journey.py        # Journey data endpoint
│       │   ├── resume.py         # Resume data endpoint
│       │   └── projects.py      # GitHub projects endpoint
│       ├── models/
│       │   └── schemas.py        # Pydantic models
│       └── prompts/
│           └── journey_teller.md # System prompt for AI
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── src/
│       ├── app/
│       │   ├── components/       # Angular components
│       │   │   ├── chatbot/      # AI chatbot component
│       │   │   ├── header/        # Header component
│       │   │   ├── footer/        # Footer component
│       │   │   ├── timeline-card/ # Journey timeline card
│       │   │   ├── project-card/  # GitHub project card
│       │   │   └── resume-subsection/
│       │   └── app.ts            # Main application
│       └── environments/         # Environment configs
└── data/
    ├── resume.yml                # Resume data
    └── journey.yml               # Journey/timeline data
```

## 🚀 Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- LLM API key (Groq, OpenAI, OpenRouter, etc.)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Heron4gf/portfolio-v1.git
   cd portfolio-v1
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

3. **Edit `.env`** with your API credentials:
   ```env
   BASE_URL="https://api.groq.com/openai/v1"
   API_KEY="your-api-key"
   MODEL_ID="openai/gpt-4o"
   CORS_ORIGINS="*"
   GITHUB_USERNAME="your_github_username"
   ```

4. **Start development environment**
   ```bash
   docker compose up
   ```

5. **Access the application**
   - Frontend: http://localhost
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Production Deployment

1. **Configure production environment**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env`** with production values:
   ```env
   BASE_URL="https://api.groq.com/openai/v1"
   API_KEY="your-production-api-key"
   MODEL_ID="openai/gpt-4o"
   CORS_ORIGINS="https://yourdomain.com"
   GITHUB_USERNAME="your_github_username"
   GITHUB_ACCESS_TOKEN="your-github-token"
   API_URL="https://yourdomain.com"
   ```

3. **Deploy with production compose**
   ```bash
   docker compose -f docker-compose.prod.yml up -d
   ```

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `BASE_URL` | LLM API base URL | `https://api.groq.com/openai/v1` |
| `API_KEY` | LLM API key | Required |
| `MODEL_ID` | LLM model identifier | Required |
| `DATA_PATH` | Path to data directory | `/data` |
| `CORS_ORIGINS` | Allowed CORS origins | `*` |
| `API_URL` | Backend API URL | `http://localhost:8000` |
| `GITHUB_USERNAME` | GitHub username for projects | Required |
| `GITHUB_TOKEN` | GitHub access token (optional) | Empty |

## 🌐 API Endpoints

### AI Generation
```
POST /api/v1/generate
Body: { "query": "string" }
Response: { "response": "string" }
```

### Journey Data
```
GET /api/v1/journey
Response: Array of journey entries
```

### Resume Data
```
GET /api/v1/resume
Response: Resume object with work, education, certifications
```

### GitHub Projects
```
GET /api/v1/projects
Response: Array of repository objects with stars, commits, etc.
```

### Health Check
```
GET /health
Response: { "status": "healthy" }
```

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern Python web framework
- **Pydantic** - Data validation
- **httpx** - Async HTTP client
- **PyYAML** - YAML parsing
- **OpenAI Python** - LLM API client

### Frontend
- **Angular 21** - Frontend framework
- **Angular Material** - UI components
- **Tailwind CSS** - Utility-first CSS
- **GSAP** - Animation library
- **Lenis** - Smooth scrolling
- **Marked** - Markdown parsing

### Infrastructure
- **Docker** - Containerization
- **NGINX** - Frontend web server
- **Docker Compose** - Orchestration

## 📝 Data Configuration

### Resume Data (`data/resume.yml`)
```yaml
work_experience:
  - title: "Job Title"
    organization: "Company"
    period: "Jan 2020 – Present"
    description: "Description..."
    tags: ["Skill1", "Skill2"]

studies:
  - title: "Degree"
    organization: "University"
    period: "2020 – 2024"
    description: "Description..."

certifications:
  - title: "Certification"
    organization: "Issuer"
    period: "2024"
    description: "Description..."
```

### Journey Data (`data/journey.yml`)
```yaml
- id: unique-id
  year: 2024
  title: "Event Title"
  organization: "Organization"
  period: "Jan 2024"
  type: experience  # experience, education, award, activity, project
  icon: work
  tags: ["Tag1", "Tag2"]
  description: "Description..."
```

## 🔒 Security Considerations

- Never commit `.env` files to version control
- Use GitHub tokens for increased API rate limits
- Configure strict CORS origins in production
- Keep API keys in secure secret management

## 📜 License

This project is for personal portfolio use.

## 👤 Author

**Aldo Giambuzzi**
- GitHub: [Heron4gf](https://github.com/Heron4gf)
- Website: Your Portfolio URL

---

Built with ❤️ using FastAPI, Angular, and Docker
