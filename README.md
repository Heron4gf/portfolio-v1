# portfolio-v1

A minimal, one-page personal portfolio with an AI assistant that answers questions about my work, and skill chips that filter the page to the work that uses each skill. Live at [aldo.giambuzzi.it](https://aldo.giambuzzi.it).

The backend exposes a FastAPI REST API with an agentic LLM pipeline — the model decides which data to retrieve via tool calls, fetches it, then generates a grounded response. The frontend is built with Angular 21 and served via NGINX inside Docker.

## How It Works

The core feature is the AI chatbot. When a user submits a query, the backend runs a two-step agentic pipeline:

1. The LLM receives the user query, an index of every entry on the page, and three tools: `go_to_section`, `go_to_card` and `filter_by_skill`.
2. The backend resolves the tool call from `data/profile.yml` (plus the GitHub repo list for projects) and injects the result back into the context.
3. The LLM generates a final, grounded response. The page shows "Jump to" links for the entries it opened, and applies the skill filter if it used one.

This is a lightweight RAG pattern without a vector database: the data corpus is small enough that full documents fit in context, so embedding-based retrieval would add complexity with no benefit.

The LLM client uses the OpenAI-compatible API interface, meaning you can swap in any provider (Groq, OpenRouter, a local Ollama instance, etc.) by changing `BASE_URL` and `MODEL_ID` in your `.env`.

## Tech Stack

**Backend:** Python, FastAPI, OpenAI Python SDK, httpx, PyYAML, Pydantic  
**Frontend:** Angular 21, plain CSS on [Caustica Design](https://caustica-design.com) tokens (glass, colour, light/dark)  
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
GET  /api/v1/profile
GET  /api/v1/projects
GET  /health
```

## Customizing Portfolio Data

All page content lives in one file: **`data/profile.yml`**. Edit it and the page and the AI assistant both update; the backend reloads it when the file changes.

- `name`, `headline`, `intro`, `location`, `email`, `links`, `now`: the top of the page.
- `filters`: the skill chips, in order.
- `experience`, `projects`, `highlights`, `education`: lists of entries with `id`, `title`, `org`, `place`, `period`, `summary` or `points`, `skills` and `link`. Text accepts `**bold**`.
- `skills` on an entry drive the filter: use the same spelling everywhere.
- `notes` on an entry are never shown on the page; only the AI assistant reads them.
- `more`: short label/value rows at the bottom (languages, training).

**`data/projects.yml`** is refreshed from the GitHub API at most once an hour, triggered by assistant questions or `/api/v1/projects`. The page doesn't show it; the assistant uses it to mention repositories that aren't on the page.

The downloadable CV is `frontend/public/assets/cv/ALDO_GIAMBUZZI_CV.pdf`.

## Author

Aldo Giambuzzi — [github.com/Heron4gf](https://github.com/Heron4gf)