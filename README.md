# portfolio-v1

A full-stack personal portfolio with an AI-powered chatbot that answers questions about my professional background, projects, and career journey. Live at [aldo.giambuzzi.it](https://aldo.giambuzzi.it).

The backend exposes a FastAPI REST API with an agentic LLM pipeline — the model decides which data to retrieve via tool calls, fetches it, then generates a grounded response. The frontend is built with Angular 21 and served via NGINX inside Docker.

## How It Works

The core feature is the AI chatbot. When a user submits a query, the backend runs a two-step agentic pipeline:

1. The LLM receives the user query alongside a set of tools (journey, resume, projects). It decides which tool to call based on the question.
2. The backend resolves the tool call — loading the relevant YAML data or fetching GitHub repos — and injects the result back into the context.
3. The LLM generates a final, grounded response using the retrieved data.

This is a lightweight RAG pattern without a vector database: the data corpus is small enough that full documents fit in context, so embedding-based retrieval would add complexity with no benefit.

The LLM client uses the OpenAI-compatible API interface, meaning you can swap in any provider (Groq, OpenRouter, a local Ollama instance, etc.) by changing `BASE_URL` and `MODEL_ID` in your `.env`.

## Tech Stack

**Backend:** Python, FastAPI, OpenAI Python SDK, httpx, PyYAML, Pydantic  
**Frontend:** Angular 21, Angular Material, Tailwind CSS, GSAP, Lenis, Marked  
**Infrastructure:** Docker, Docker Compose, NGINX

## Setup

### Prerequisites

- Docker and Docker Compose
- An API key for any OpenAI-compatible LLM provider (Groq, OpenRouter, OpenAI, etc.)

### Running Locally

```bash
git clone https://github.com/Heron4gf/portfolio-v1.git
cd portfolio-v1
cp .env.example .env
```

Edit `.env` with your credentials:

```env
BASE_URL="https://api.groq.com/openai/v1"
API_KEY="your-api-key"
MODEL_ID="llama-3.3-70b-versatile"
CORS_ORIGINS="*"
GITHUB_USERNAME="your_github_username"
GITHUB_ACCESS_TOKEN=""
API_URL="http://localhost:8000"
```

Then start the stack:

```bash
docker compose up
```

The frontend will be available at `http://localhost` and the backend API at `http://localhost:8000`. Interactive API docs are at `http://localhost:8000/docs`.

### Production Deployment

```bash
docker compose -f docker-compose.prod.yml up -d
```

In production, set `CORS_ORIGINS` to your actual domain and provide a `GITHUB_ACCESS_TOKEN` to avoid hitting GitHub's unauthenticated rate limits. The GitHub token only needs read access to public repos.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `BASE_URL` | yes | LLM provider base URL (OpenAI-compatible) |
| `API_KEY` | yes | LLM API key |
| `MODEL_ID` | yes | Model identifier, e.g. `llama-3.3-70b-versatile` |
| `DATA_PATH` | no | Path to data directory, defaults to `/data` |
| `CORS_ORIGINS` | no | Comma-separated allowed origins, defaults to `*` |
| `API_URL` | no | Backend URL used by the frontend, defaults to `http://localhost:8000` |
| `GITHUB_USERNAME` | yes | GitHub username to fetch public repos from |
| `GITHUB_ACCESS_TOKEN` | no | GitHub PAT for higher API rate limits |
| `MAX_RETRIES` | no | LLM retry attempts on empty response, defaults to `3` |
| `RETRY_DELAY` | no | Seconds between retries, defaults to `0.5` |

## API Endpoints

```
POST /api/v1/generate        body: { "query": string }
GET  /api/v1/journey
GET  /api/v1/resume
GET  /api/v1/projects
GET  /health
```

## Customizing Portfolio Data

All content is driven by YAML files in `data/`. Editing these is all you need to update what the AI knows and what the UI shows.

**`data/resume.yml`** — work experience, studies, certifications. Each entry supports `title`, `organization`, `period`, `description`, `tags`, `link`, and `image`.

**`data/journey.yml`** — chronological timeline entries. Each entry supports `id`, `year`, `title`, `organization`, `period`, `type` (one of `experience`, `education`, `award`, `activity`, `project`), `icon`, `tags`, `description`.

**`data/projects.yml`** — auto-generated and refreshed from the GitHub API with a 1-hour TTL cache. You can manually set `featured: true` on any entry to pin it to the top of the projects section. Custom descriptions you set here are preserved across cache refreshes.

## Author

Aldo Giambuzzi — [github.com/Heron4gf](https://github.com/Heron4gf)