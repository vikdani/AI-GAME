class GameEngine {
    constructor(canvas, callbacks) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.callbacks = callbacks;
        this.animationId = null;

        // Constants
        this.PADDLE_HEIGHT = 15;
        this.PADDLE_WIDTH = 100;
        this.BALL_RADIUS = 8;
        this.BRICK_ROW_COUNT = 5;
        this.BRICK_COLUMN_COUNT = 9;
        this.BRICK_WIDTH = 75;
        this.BRICK_HEIGHT = 20;
        this.BRICK_PADDING = 10;
        this.BRICK_OFFSET_TOP = 50;
        this.BRICK_OFFSET_LEFT = 20;

        // State
        this.score = 0;
        this.level = Number(this.callbacks.startingLevel) || 1;
        this.rightPressed = false;
        this.leftPressed = false;
        
        // Objects
        this.paddleX = (this.canvas.width - this.PADDLE_WIDTH) / 2;
        this.ball = {
            x: this.canvas.width / 2,
            y: this.canvas.height - 30,
            dx: 4 + (this.level * 0.2),
            dy: -(4 + (this.level * 0.2)),
            speed: 5 + (this.level * 0.5),
            history: []
        };

        this.bricks = [];
        this.particles = [];
        this.powerups = [];
        this.gridOffset = 0;
        
        this.colors = ['#00f3ff', '#ff00ea', '#00ff66', '#9d00ff', '#ffff00'];
        
        this.initBricks();
        
        // Event listeners
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleKeyUp = this.handleKeyUp.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
        
        document.addEventListener('keydown', this.handleKeyDown);
        document.addEventListener('keyup', this.handleKeyUp);
        document.addEventListener('mousemove', this.handleMouseMove);
    }

    playTone(frequency, type, duration) {
        if (!this.audioCtx) return;
        try {
            const oscillator = this.audioCtx.createOscillator();
            const gainNode = this.audioCtx.createGain();
            oscillator.type = type;
            oscillator.frequency.setValueAtTime(frequency, this.audioCtx.currentTime);
            
            gainNode.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioCtx.destination);
            
            oscillator.start();
            oscillator.stop(this.audioCtx.currentTime + duration);
        } catch(e) {}
    }

    initBricks() {
        this.bricks = [];
        for (let c = 0; c < this.BRICK_COLUMN_COUNT; c++) {
            this.bricks[c] = [];
            for (let r = 0; r < this.BRICK_ROW_COUNT + Math.min(this.level - 1, 3); r++) {
                this.bricks[c][r] = { 
                    x: 0, 
                    y: 0, 
                    status: 1 + Math.floor(Math.random() * Math.min(this.level, 3)), // Block health
                    color: this.colors[r % this.colors.length]
                };
            }
        }
    }

    createParticles(x, y, color) {
        for(let i=0; i<15; i++) {
            this.particles.push({
                x, y,
                dx: (Math.random() - 0.5) * 8,
                dy: (Math.random() - 0.5) * 8,
                life: 1,
                color
            });
        }
    }

    spawnPowerup(x, y) {
        if (Math.random() < 0.15) { // 15% chance
            this.powerups.push({
                x, y,
                type: Math.random() > 0.5 ? 'expand' : 'points',
                dy: 2.5,
                radius: 8
            });
        }
    }

    drawPowerups() {
        for(let i = this.powerups.length - 1; i >= 0; i--) {
            let p = this.powerups[i];
            p.y += p.dy;
            
            // Draw Capsule Base
            this.ctx.beginPath();
            // Use arc and rect fallback if roundRect is not supported, but roundRect is standard HTML5 now
            if (this.ctx.roundRect) {
                this.ctx.roundRect(p.x - 20, p.y - 12, 40, 24, 12);
            } else {
                this.ctx.rect(p.x - 20, p.y - 12, 40, 24);
            }
            this.ctx.fillStyle = p.type === 'expand' ? '#00ff66' : '#ff00ea';
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = this.ctx.fillStyle;
            this.ctx.fill();
            this.ctx.closePath();
            
            // Text branding inside Powerup
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = "#050510";
            this.ctx.font = "bold 12px 'Orbitron', Courier";
            this.ctx.textAlign = "center";
            this.ctx.textBaseline = "middle";
            this.ctx.fillText(p.type === 'expand' ? 'W-I-D-E' : '+50', p.x, p.y + 1);

            // Check collision with paddle
            if (p.y + p.radius >= this.canvas.height - this.PADDLE_HEIGHT - 10 &&
                p.x >= this.paddleX && p.x <= this.paddleX + this.PADDLE_WIDTH) {
                
                if (p.type === 'expand') {
                    this.PADDLE_WIDTH = Math.min(200, this.PADDLE_WIDTH + 40);
                    // Shrink back after 10s
                    setTimeout(() => { this.PADDLE_WIDTH = Math.max(100, this.PADDLE_WIDTH - 40); }, 10000);
                } else if (p.type === 'points') {
                    this.score += 50;
                    this.callbacks.onScore(this.score);
                }
                this.powerups.splice(i, 1);
            } 
            // Remove if off screen
            else if (p.y > this.canvas.height) {
                this.powerups.splice(i, 1);
            }
        }
    }

    drawParticles() {
        for(let i=this.particles.length-1; i>=0; i--) {
            let p = this.particles[i];
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, Math.random() * 3 + 1, 0, Math.PI*2);
            this.ctx.fillStyle = `rgba(${this.hexToRgb(p.color)}, ${p.life})`;
            this.ctx.fill();
            this.ctx.closePath();

            p.x += p.dx;
            p.y += p.dy;
            p.life -= 0.02;

            if(p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    hexToRgb(hex) {
        let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? 
            `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : 
            '255, 255, 255';
    }

    handleKeyDown(e) {
        if (e.key === 'Right' || e.key === 'ArrowRight') this.rightPressed = true;
        else if (e.key === 'Left' || e.key === 'ArrowLeft') this.leftPressed = true;
    }

    handleKeyUp(e) {
        if (e.key === 'Right' || e.key === 'ArrowRight') this.rightPressed = false;
        else if (e.key === 'Left' || e.key === 'ArrowLeft') this.leftPressed = false;
    }

    handleMouseMove(e) {
        let relativeX = e.clientX - this.canvas.getBoundingClientRect().left;
        if (relativeX > 0 && relativeX < this.canvas.width) {
            this.paddleX = relativeX - this.PADDLE_WIDTH / 2;
        }
    }

    drawBall() {
        // Draw trailing comet history
        for (let i = 0; i < this.ball.history.length; i++) {
            let pos = this.ball.history[i];
            let alpha = (i + 1) / this.ball.history.length;
            this.ctx.beginPath();
            this.ctx.arc(pos.x, pos.y, this.BALL_RADIUS * (alpha * 0.8), 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(0, 243, 255, ${alpha * 0.5})`;
            this.ctx.fill();
            this.ctx.closePath();
        }

        // Auto limit history size
        this.ball.history.push({x: this.ball.x, y: this.ball.y});
        if (this.ball.history.length > 10) this.ball.history.shift();

        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.BALL_RADIUS, 0, Math.PI * 2);
        this.ctx.fillStyle = "#ffffff";
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = "#ffffff";
        this.ctx.fill();
        this.ctx.closePath();
        this.ctx.shadowBlur = 0; // reset
    }

    drawPaddle() {
        this.ctx.beginPath();
        this.ctx.rect(this.paddleX, this.canvas.height - this.PADDLE_HEIGHT - 10, this.PADDLE_WIDTH, this.PADDLE_HEIGHT);
        this.ctx.fillStyle = "#00f3ff";
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = "#00f3ff";
        this.ctx.fill();
        this.ctx.closePath();
        this.ctx.shadowBlur = 0;
    }

    drawBricks() {
        for (let c = 0; c < this.BRICK_COLUMN_COUNT; c++) {
            for (let r = 0; r < this.bricks[c].length; r++) {
                if (this.bricks[c][r].status > 0) {
                    let brickX = (c * (this.BRICK_WIDTH + this.BRICK_PADDING)) + this.BRICK_OFFSET_LEFT;
                    let brickY = (r * (this.BRICK_HEIGHT + this.BRICK_PADDING)) + this.BRICK_OFFSET_TOP;
                    this.bricks[c][r].x = brickX;
                    this.bricks[c][r].y = brickY;
                    
                    this.ctx.beginPath();
                    this.ctx.rect(brickX, brickY, this.BRICK_WIDTH, this.BRICK_HEIGHT);
                    this.ctx.fillStyle = this.bricks[c][r].color;
                    this.ctx.shadowBlur = 10;
                    this.ctx.shadowColor = this.bricks[c][r].color;
                    // Add border
                    this.ctx.lineWidth = 2;
                    this.ctx.strokeStyle = "rgba(255,255,255,0.5)";
                    this.ctx.fill();
                    this.ctx.stroke();
                    this.ctx.closePath();
                    
                    // Draw health lines if status > 1
                    if (this.bricks[c][r].status > 1) {
                         this.ctx.fillStyle = "rgba(0,0,0,0.5)";
                         this.ctx.fillRect(brickX + 5, brickY + 5, this.BRICK_WIDTH - 10, this.BRICK_HEIGHT - 10);
                    }
                    this.ctx.shadowBlur = 0;
                }
            }
        }
    }

    collisionDetection() {
        let activeBricks = 0;
        for (let c = 0; c < this.BRICK_COLUMN_COUNT; c++) {
            for (let r = 0; r < this.bricks[c].length; r++) {
                let b = this.bricks[c][r];
                if (b.status > 0) {
                    activeBricks++;
                    if (this.ball.x > b.x && this.ball.x < b.x + this.BRICK_WIDTH && this.ball.y > b.y && this.ball.y < b.y + this.BRICK_HEIGHT) {
                        this.ball.dy = -this.ball.dy;
                        b.status--;
                        
                        // Shake effect for hits
                        this.callbacks.triggerShake();
                        
                        if (b.status === 0) {
                            this.playTone(400, 'square', 0.1);
                            this.score += 10 * this.level;
                            this.callbacks.onScore(this.score);
                            this.createParticles(b.x + this.BRICK_WIDTH/2, b.y + this.BRICK_HEIGHT/2, b.color);
                            this.spawnPowerup(b.x + this.BRICK_WIDTH/2, b.y + this.BRICK_HEIGHT/2);
                        } else {
                            this.playTone(200, 'sawtooth', 0.1);
                            this.score += 2 * this.level;
                            this.callbacks.onScore(this.score);
                        }
                    }
                }
            }
        }
        
        // Level Complete
        if (activeBricks === 0) {
            this.level++;
            this.callbacks.onLevelUp(this.level);
            
            // Level up fanfare
            this.playTone(600, 'square', 0.2);
            setTimeout(() => this.playTone(800, 'square', 0.4), 200);

            this.ball.speed += 0.5;
            let currentSpeed = Math.sqrt(this.ball.dx*this.ball.dx + this.ball.dy*this.ball.dy);
            let multiplier = this.ball.speed / currentSpeed;
            this.ball.dx *= multiplier;
            this.ball.dy *= multiplier;
            this.initBricks();
            
            // Reset ball to middle
            this.ball.x = this.canvas.width / 2;
            this.ball.y = this.canvas.height - 30;
            this.ball.dy = -Math.abs(this.ball.dy);
        }
    }

    drawBackground() {
        this.ctx.fillStyle = 'rgba(5, 5, 16, 0.4)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw moving cyber grid
        this.ctx.strokeStyle = 'rgba(0, 243, 255, 0.05)';
        this.ctx.lineWidth = 1;
        this.gridOffset = (this.gridOffset + 1) % 50;
        
        this.ctx.beginPath();
        for (let x = 0; x <= this.canvas.width; x += 50) {
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
        }
        for (let y = this.gridOffset; y <= this.canvas.height; y += 50) {
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
        }
        this.ctx.stroke();
        this.ctx.closePath();
    }

    draw() {
        if (!this.canvas) return;
        
        this.drawBackground();

        this.drawBricks();
        this.drawBall();
        this.drawPaddle();
        this.drawParticles();
        this.drawPowerups();
        this.collisionDetection();

        // Bounce left right
        if (this.ball.x + this.ball.dx > this.canvas.width - this.BALL_RADIUS || this.ball.x + this.ball.dx < this.BALL_RADIUS) {
            this.ball.dx = -this.ball.dx;
        }
        
        // Bounce top
        if (this.ball.y + this.ball.dy < this.BALL_RADIUS) {
            this.playTone(400, 'sine', 0.1);
            this.ball.dy = -this.ball.dy;
        } 
        // Bottom (paddle or game over)
        else if (this.ball.y + this.ball.dy > this.canvas.height - this.BALL_RADIUS - 10) {
            if (this.ball.x > this.paddleX - 5 && this.ball.x < this.paddleX + this.PADDLE_WIDTH + 5) {
                this.playTone(300, 'sine', 0.15); // Hit Paddle Sound
                // Determine bounce angle based on where it hit paddle
                let hitPoint = this.ball.x - (this.paddleX + this.PADDLE_WIDTH / 2);
                this.ball.dx = hitPoint * 0.15; // Added squish factor
                this.ball.dy = -this.ball.dy;
                
                // normalize speed
                let currentSpeed = Math.sqrt(this.ball.dx*this.ball.dx + this.ball.dy*this.ball.dy);
                let multiplier = this.ball.speed / currentSpeed;
                this.ball.dx *= multiplier;
                this.ball.dy *= multiplier;
            } else if(this.ball.y + this.ball.dy > this.canvas.height - this.BALL_RADIUS) {
                this.callbacks.onGameOver();
                return; // Stop drawing
            }
        }

        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;

        // Move paddle
        if (this.rightPressed && this.paddleX < this.canvas.width - this.PADDLE_WIDTH) {
            this.paddleX += 7;
        }
        else if (this.leftPressed && this.paddleX > 0) {
            this.paddleX -= 7;
        }

        this.animationId = requestAnimationFrame(() => this.draw());
    }

    start() {
        // Initialize dynamic Audio Synth context (Requires user click interaction to bypass browser autoplay rules)
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if(this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
        this.draw();
    }

    cleanup() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('keyup', this.handleKeyUp);
        document.removeEventListener('mousemove', this.handleMouseMove);
    }
}

export default GameEngine;
