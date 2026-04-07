import express from 'express';
import cors from 'cors';
import db from './database.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Routes
// Get top scores
app.get('/api/leaderboard', (req, res) => {
    db.all('SELECT * FROM scores ORDER BY score DESC LIMIT 10', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ data: rows });
    });
});

// Submit a new score
app.post('/api/score', (req, res) => {
    const { username, score, level } = req.body;
    
    if (!username || score === undefined) {
        return res.status(400).json({ error: 'Username and score are required' });
    }
    
    db.run(
        'INSERT INTO scores (username, score, level) VALUES (?, ?, ?)',
        [username, score, level || 1],
        function (err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({
                message: 'Score saved successfully',
                id: this.lastID
            });
        }
    );
});

// Get user specific stats
app.get('/api/stats/:username', (req, res) => {
    const { username } = req.params;
    db.get('SELECT MAX(score) as highScore, MAX(level) as highestLevel, COUNT(id) as gamesPlayed FROM scores WHERE username = ?', [username], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ data: row });
    });
});

app.get('/api/users', (req, res) => {
    db.all('SELECT DISTINCT username FROM scores ORDER BY username ASC', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ data: rows.map(r => r.username) });
    });
});

import path from 'path';
const __dirname = path.resolve();

// Serve frontend static build
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Ensure API exists here, but also catch-all for react
app.get('*', (req, res) => {
    if(!req.path.startsWith('/api')) {
        res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
    } else {
        res.status(404).json({error: 'API Route missing'});
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
