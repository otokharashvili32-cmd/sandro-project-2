# Project Architecture

> **Note:** This document contains technical solutions and architecture decisions from a big picture perspective.

## Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Data Storage:** In-memory (hardcoded data) - *No database initially*
- **Port:** 5000 (default)

### Frontend
- **Framework:** React
- **Build Tool:** Create React App
- **Port:** 3000 (default)

## Project Structure

```
project-root/
├── backend/           # Node.js backend server
│   ├── server.js      # Main server file
│   └── package.json   # Backend dependencies
├── frontend/          # React frontend application
│   └── src/           # React source files
├── doc/               # Documentation folder
│   ├── 01_FEATURES.md        # Possible features reference
│   ├── 02_ARCHITECTURE.md    # Architecture and technical decisions
│   └── [DATE]_UPDATE.md      # Daily update logs
└── package.json       # Root workspace configuration
```

## Communication

- **API Endpoints:** Backend exposes REST API on `http://localhost:5000`
- **CORS:** Enabled for local development
- **Data Format:** JSON

## Development Workflow

- Run both servers: `npm run dev` (from root)
- Run backend only: `npm run server`
- Run frontend only: `npm run client`

## Future Considerations

- Database integration (when needed)
- Authentication/Authorization (if required)
- Deployment strategy
- Testing setup

---

**Last Updated:** Initial setup

