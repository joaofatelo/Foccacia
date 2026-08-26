# FOCCACIA

**F**ootball **C**omplete **C**lubs **A**PI and **C**helas **I**nternet **A**pplication

A Node.js web application that lets a user build "Favorite XI" squads (11 starting players) using real players from real football competitions, with live data from the [football-data.org API](https://www.football-data.org/).

Academic project developed for the **Introduction to Web Programming (IPW)** course at ISEL.

## Features

- **User authentication** (register / login / logout) with `passport` and signed cookie-based sessions.
- **Live competitions and teams lookup** through the football-data.org API, with a simple in-memory cache to reduce API calls.
- **"Favorite XI" group management**: create, edit, view, and delete groups tied to a competition and season.
- **Player management within a group**: add players (validated against the real team/competition data) and remove them, with an 11-player limit per group.
- **REST Web API** and a **web interface** (Handlebars) both built on the same business logic services.
- **Elasticsearch persistence**, with an alternative in-memory implementation available for development/testing.
- **Unit and integration tests** with Mocha + Chai.

## Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (ES Modules) |
| Web server | Express 5 |
| Views | `hbs` (Handlebars) |
| Authentication | Passport (Local Strategy) + express-session |
| Database | Elasticsearch (or in-memory implementation) |
| External API | football-data.org v4 |
| Testing | Mocha + Chai |

## Project structure

```
src/
  foccacia-server.mjs        # Express bootstrap, sessions, passport and routes
  foccacia-web-api.mjs       # Web API controllers (JSON)
  foccacia-web-site.mjs      # web interface controllers (views)
  foccacia-auth-web-ui.mjs   # login/register/logout controllers
  foccacia-services.mjs      # business logic (validation, rules)
  foccacia-data-elastic.mjs  # data access via Elasticsearch
  foccacia-data-mem.mjs      # in-memory data access (alternative)
  fapi-teams-data.mjs        # football-data.org API client (with cache)
views/                       # Handlebars templates
docs/                        # OpenAPI spec and .http test collections
test/                        # unit and integration tests
```

## Getting started

### Prerequisites

- Node.js 18+
- An Elasticsearch instance running at `http://localhost:9200` (or swap `foccacia-data-elastic.mjs` for `foccacia-data-mem.mjs` in the import inside `foccacia-server.mjs` to run everything in memory, with no external dependencies)
- A free [football-data.org](https://www.football-data.org/) account to get an API token

### Installation

```bash
git clone https://github.com/AfonsoSanMiguel/foccacia.git
cd foccacia
npm install
```

### Configuration

Create a `.env` file in the project root based on `.env.example`:

```bash
cp .env.example .env
```

Then fill in your football-data.org token and a session secret:

```
FOOTBALL_API_TOKEN=your_token_here
SESSION_SECRET=a_long_random_string
```

### Run

```bash
npm start
```

The app will be available at `http://localhost:8080`.

### Tests

```bash
npm test              # unit tests (with mocks)
npm run test:integration
npm run test:all
```

## Web API

| Method | Route | Description |
|---|---|---|
| GET | `/api/competitions` | List available competitions |
| GET | `/api/competitions/:competitionCode/teams` | List teams/players for a competition/season |
| POST | `/api/user` | Create a new user |
| GET | `/api/favoriteXI` | List the authenticated user's groups |
| POST | `/api/favoriteXI` | Create a new group |
| GET / PUT / DELETE | `/api/favoriteXI/:groupId` | View, edit, or delete a group |
| POST | `/api/favoriteXI/:groupId/players` | Add a player to the group |
| DELETE | `/api/favoriteXI/:groupId/players/:playerId` | Remove a player from the group |

The full spec (OpenAPI) is available at [`docs/foccacia-api-spec.json`](docs/foccacia-api-spec.json), and ready-to-use `.http` request collections are in [`docs/`](docs/) (VS Code REST Client / IntelliJ HTTP Client).

## Authors

- Afonso San Miguel
- João Fatelo
- Gonçalo Antão

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
