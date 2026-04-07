import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Trophy, User, Zap } from 'lucide-react';
import GameEngine from './game/GameEngine';

const API_URL = window.location.port === '5173' ? 'http://localhost:3001/api' : '/api';

function App() {
  const [gameState, setGameState] = useState('START'); // START, PLAYING, GAMEOVER
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [username, setUsername] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [playerStats, setPlayerStats] = useState(null);
  const [shake, setShake] = useState(false);
  const canvasRef = useRef(null);
  const engineRef = useRef(null);

  const [usersList, setUsersList] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState(1);

  useEffect(() => {
    fetchLeaderboard();
    fetchUsersList();
  }, []);

  const fetchUsersList = async () => {
    try {
      const res = await axios.get(`${API_URL}/users`);
      setUsersList(res.data.data);
    } catch (err) {
      console.error('Failed to fetch users', err);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get(`${API_URL}/leaderboard`);
      setLeaderboard(res.data.data);
    } catch (err) {
      console.error('Failed to fetch leaderboard', err);
    }
  };

  const fetchPlayerStats = async (name) => {
    try {
      const res = await axios.get(`${API_URL}/stats/${name}`);
      setPlayerStats(res.data.data);
    } catch (err) {
      console.error('Failed to fetch stats', err);
    }
  };

  const submitScore = async () => {
    if (!username) return;
    try {
      await axios.post(`${API_URL}/score`, { username, score, level });
      fetchLeaderboard();
      fetchPlayerStats(username);
    } catch (err) {
      console.error('Failed to submit score', err);
    }
  };

  const startGame = () => {
    if (!username) return alert('Enter a username first!');
    setGameState('PLAYING');
    setScore(0);
    setLevel(1);
    
    if (engineRef.current) {
      engineRef.current.cleanup();
    }

    engineRef.current = new GameEngine(
      canvasRef.current, 
      {
        startingLevel: selectedLevel,
        onScore: (s) => setScore(s),
        onLevelUp: (l) => setLevel(l),
        onGameOver: () => {
          setGameState('GAMEOVER');
        },
        triggerShake: () => {
          setShake(true);
          setTimeout(() => setShake(false), 500);
        }
      }
    );
    engineRef.current.start();
  };

  useEffect(() => {
    if (gameState === 'GAMEOVER') {
      submitScore();
    }
  }, [gameState]);

  return (
    <div className="app-container">
      <div className={`game-section ${shake ? 'shake' : ''}`}>
        <div className="canvas-container">
          <canvas ref={canvasRef} width={800} height={600} />
          
          {gameState === 'START' && (
            <div className="overlay">
              <h1 className="arcade-text">NEON BREAKOUT</h1>
              <div className="input-group">
                <input 
                  type="text" 
                  placeholder="SELECT OR TYPE NEW USER" 
                  list="known-users"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value.toUpperCase());
                    if(e.target.value) fetchPlayerStats(e.target.value.toUpperCase());
                  }}
                  maxLength={15}
                />
                <datalist id="known-users">
                  {usersList.map((u, i) => <option key={i} value={u} />)}
                </datalist>
                
                <div style={{ display: 'flex', flexDirection: 'column', marginTop: '15px', gap: '5px' }}>
                  <label style={{color: 'var(--neon-green)', fontFamily: 'Orbitron', fontSize: '1rem', textShadow: '0 0 5px var(--neon-green)'}}>STARTING DIFFICULTY LEVEL</label>
                  <input 
                    type="number" 
                    value={selectedLevel}
                    min="1"
                    max="50"
                    onChange={(e) => setSelectedLevel(parseInt(e.target.value) || 1)}
                  />
                </div>
              </div>
              <button className="glow-btn" onClick={startGame}>START GAME</button>
            </div>
          )}

          {gameState === 'GAMEOVER' && (
            <div className="overlay">
              <h1 className="arcade-text" style={{ color: 'var(--neon-pink)', textShadow: '0 0 20px var(--neon-pink)' }}>
                SYSTEM FAILURE
              </h1>
              <p className="arcade-text">FINAL SCORE: {score} | LEVEL: {level}</p>
              <button className="glow-btn pink" onClick={startGame}>TRY AGAIN</button>
            </div>
          )}
        </div>
        
        {gameState === 'PLAYING' && (
            <div style={{ position: 'absolute', top: 10, left: 20, pointerEvents: 'none' }}>
                <div style={{fontFamily: 'Orbitron', fontSize: '1.5rem', color: 'var(--neon-cyan)', textShadow: '0 0 10px var(--neon-cyan)'}}>SCORE: {score}</div>
                <div style={{fontFamily: 'Orbitron', fontSize: '1.2rem', color: 'var(--neon-purple)', textShadow: '0 0 10px var(--neon-purple)'}}>LEVEL: {level}</div>
            </div>
        )}
      </div>

      <div className="side-section">
        <div className="glass-panel leaderboard">
          <h2><Trophy size={20} style={{marginRight: '10px'}}/> LEADERBOARD</h2>
          <ul className="score-list">
            {leaderboard.map((item, index) => (
              <li key={index} className="score-item">
                <span className="rank">#{index + 1}</span>
                <span className="name">{item.username}</span>
                <span className="score">{item.score}</span>
              </li>
            ))}
            {leaderboard.length === 0 && <li style={{textAlign: 'center', opacity: 0.5}}>No scores yet</li>}
          </ul>
        </div>

        {username && (
          <div className="glass-panel player-stats">
            <h3><User size={18} style={{marginRight: '8px'}}/> {username}'S STATS</h3>
            <div className="stat-row">
              <span className="stat-label">HIGH SCORE</span>
              <span className="stat-value">{playerStats?.highScore || 0}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">MAX LEVEL</span>
              <span className="stat-value">{playerStats?.highestLevel || 1}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">GAMES PLAYED</span>
              <span className="stat-value">{playerStats?.gamesPlayed || 0}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
