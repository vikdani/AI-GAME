# AI Game Development Project: Neon Breakout

## 📌 Project Overview
**Neon Breakout** is a premium, endless-runner style brick-breaker arcade game developed as part of an AI-assisted development challenge. The objective of the project was to create a functional core game (Part 1) and expand it into a fully scalable system with persistent data tracking and API-driven logic (Part 2).

## 🛠 Technology Stack
### Frontend
* **React.js & Vite**: Provides the reactive UI shell, state management, and hot-reloading architecture.
* **HTML5 Canvas & Vanilla JS**: A custom-built game physics engine to handle rendering 60FPS collision mapping and particle effects without bogging down the DOM.
* **Axios**: Establishes API communication bridging the UI to the backend.
* **CSS & Glassmorphism**: Utilizes CSS variables, blur filters, and keyframe animations to create a high-quality "Neon Arcade" aesthetic.

### Backend
* **Node.js & Express.js**: A lightweight, scalable RESTful backend to securely handle frontend payloads.
* **SQLite3**: An embedded, zero-configuration SQL database mapping user progression and scoring logic systematically.

## ⚙️ Core Architecture

### Part 1: Core Mechanics (`src/game/GameEngine.js`)
The core mechanic deviates from basic HTML games by establishing an internal class (`GameEngine`):
1. **Dynamic Physics**: The paddle isn't just a bounce pad; depending on where the ball strikes the paddle relative to its center, the vector trajectory is dynamically adjusted via a calculated squish factor.
2. **Infinite Scaling System**: Whenever the player completely clears the screen, the engine iterates the `Level` state. This spawns new block arrays with inherently higher "block health" while mathematically scaling up the global ball speed vector.
3. **Particle Visuals**: Whenever a block breaks, an internal array logic generates outward bursting `rgba()` localized particle trails that gradually lose life/opacity per frame.

### Part 2: System Expansion (`backend/server.js` & `database.js`)
Instead of simply holding scores in localized memory (`localStorage`), a fully separated Microservice handles persistence.
1. **Database Modeling**: The SQLite database features a robust `scores` schema (`id`, `username`, `score`, `level`, `timestamp`). 
2. **REST API Interfaces**:
   * `GET /api/leaderboard`: Ranks queries by descending score values.
   * `GET /api/stats/:username`: Invokes `MAX()` and `COUNT()` aggregation queries to return absolute High Scores, Maximum Stages reached, and Games Played for the active session context.
   * `POST /api/score`: Safely validates and commits the session payload to disk.

## 🚀 How to Run Locally
Ensure you have `Node.js` installed on your machine.

**1. Start the Backend API**
```bash
cd backend
npm install
npm start
```
*(Runs on `http://localhost:3001` with database auto-generation)*

**2. Start the Frontend Game Server**
```bash
cd frontend
npm install
npm run dev
```
*(Runs on `http://localhost:5173`)*

## 💡 AI Implementation Note
This architecture heavily utilizes modern structural paradigms. Separating the physics frame loop (`requestAnimationFrame`) from the `React` state cycle establishes enterprise-level frontend optimization logic. The backend acts as a highly scalable microservice that can be eventually migrated to PostgreSQL or MongoDB without breaking the API contract.
