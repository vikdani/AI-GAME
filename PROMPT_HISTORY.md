# AI Development Prompt History

This document outlines the chronological prompts and instructions provided to the AI agent during the development and iteration of "Neon Breakout".

### Prompt 1 (Initial Setup & Core Objectives)
> "Build a game using AI-assisted development only. It should be an Arcade game. I choose Brick Breaker. Make it easy and exciting. Part 1 needs basic implementation and Part 2 needs system expansion (persistent scoring system, API-driven data)."

### Prompt 2 (Technical Architecture Documentation)
> "give me front end and backend detaiks"
> "i have to submit this to my sir, please give me details"
(Requested exact architecture details for grading. AI outputted `PROJECT_REPORT.md` serving as the main assignment hand-in.)

### Prompt 3 (Database Log Verifications)
> "how i an see database entriues"
> "how i can see the logs of entry for all the usrers"
(AI provided CLI scripts via `view_db.js` and local SQLite viewers to display all database scoring logic).

### Prompt 4 (System Expansion / Dynamic Configurations)
> "please make one modification like i can add new users and make different levels"
(Requested dynamic capabilities. AI built a data-linked user selector and a difficulty scaling mechanism attached to the HTML canvas load engine).

### Prompt 5 (Deployment & Port Unification)
> "i want to share this to my sir, how can i do that so he can run"
> "any easy way, like ngrok"
> "tunnel is not available error"
(Requested external access. AI bound the Vite frontend builder strictly inside the Express server loop and launched a 0-dependency persistent SSH port proxy using Serveo for public tunneling).

### Prompt 6 (Refinement: Responsiveness & Gameplay Depth)
> "can you enhacned the game more, like foer short screen the bottom is invisible and make it more rich and do more stuf"
(AI utilized CSS Flexbox Aspect-Ratios for cross-screen support. Authored raw physics overrides enabling Falling Powerup Capsules and embedded infinite cyber grids).

### Prompt 7 (Refinement: High-Level UI & UX Upgrades)
> "also add on start screen that tag levels, user cant undersatnd the 1,2 like thing, and can power can be lokks like glowing something"
> "one thing, make background other than game screen looks fantastic"
(AI remodeled UI forms, completely rebuilt powerup rendering to visually distinct text-injected pills, and authored a 100vw dynamic vignette CSS pulse for the website).

### Prompt 8 (Refinement: Extra Features / The "Juice")
> "so you ad any feature or update to this so this looks good?"
(Requested absolute polish. AI autonomously built a mathematical Web Audio API synthesizer for retro Arcade sounds natively in code, and built a dynamic trailing alpha-shadow comet algorithm connected to the ball trajectory).

### Delivery Summary
The AI handled 100% of the project infrastructure, database modeling, collision optimization math, network proxy handling, and code scaffolding natively via autonomous terminal bridging in response to these structural user prompts.
