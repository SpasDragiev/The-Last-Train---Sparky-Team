import { Player } from './player.js';
import { UI } from './ui.js';
import { Enemy } from './enemy.js';

export class Game {
    constructor(canvas, input) {
        this.canvas = canvas;
        this.c = canvas.getContext('2d');
        this.input = input;

        this.state = 'menu';
        this.sound = true;
        this.time = 0;

        this.player = new Player();

        this.world = {
            width: 2200,
            floor: 608,
            onShot: () => this.beep()
        };

        this.camera = 0;

        this.enemies = [];
        this.spits = [];

        this.ui = new UI(this);
        this.ui.state(this.state);
    }

    // GAME STATES

    setState(s) {
        this.state = s;
        this.ui.state(s);
    }

    start() {
        this.player = new Player();
        this.camera = 0;

        // Spawn enemies
        this.enemies = [
            new Enemy('shambler', 700),
            new Enemy('crawler', 1050),
            new Enemy('spitter', 1450),
            new Enemy('brute', 1900)
        ];

        this.spits = [];

        this.setState('playing');
    }

    menu() {
        this.setState('menu');
    }

    resume() {
        this.setState('playing');
    }

    win() {
        this.setState('victory');
    }

    // SOUND EFFECTS

    beep() {
        if (!this.sound) return;

        try {
            this.audio ??= new AudioContext();

            const o = this.audio.createOscillator();
            const g = this.audio.createGain();

            o.type = 'sawtooth';

            o.frequency.setValueAtTime(
                120,
                this.audio.currentTime
            );

            o.frequency.exponentialRampToValueAtTime(
                35,
                this.audio.currentTime + 0.09
            );

            g.gain.setValueAtTime(
                0.045,
                this.audio.currentTime
            );

            g.gain.exponentialRampToValueAtTime(
                0.001,
                this.audio.currentTime + 0.1
            );

            o.connect(g).connect(this.audio.destination);

            o.start();
            o.stop(this.audio.currentTime + 0.11);
        } catch {}
    }

    // UPDATE GAME

    update(dt) {
        this.time += dt;

        // Pause
        if (this.input.hit('Escape')) {
            if (this.state === 'playing') {
                this.setState('paused');
            } else if (this.state === 'paused') {
                this.resume();
            }
        }

        if (this.state !== 'playing') return;

        // Update player
        this.player.update(
            dt,
            this.input,
            this.world
        );

        // Update enemies
        for (const enemy of this.enemies) {
            if (enemy.dead) continue;

            const spit = enemy.update(
                dt,
                this.player
            );

            if (spit) {
                this.spits.push(spit);
            }
        }

        // Update spitter projectiles
        for (const spit of this.spits) {
            spit.update(
                dt,
                this.player,
                this.world
            );
        }

        // Remove inactive projectiles
        this.spits = this.spits.filter(
            spit => !spit.dead
        );

        // Bullet collisions
        this.player.bullets = this.player.bullets.filter(b => {
            const previousX = b.previousX ?? b.x;

            const left = Math.min(
                b.x,
                previousX
            );

            const right = Math.max(
                b.x,
                previousX
            ) + 13;

            const targets = this.enemies.filter(e =>
                !e.dead &&
                right >= e.x &&
                left <= e.x + e.w &&
                b.y + 3 >= e.y &&
                b.y <= e.y + e.h
            );

            targets.sort((a, z) =>
                b.vx > 0
                    ? a.x - z.x
                    : z.x - a.x
            );

            if (!targets.length) {
                return true;
            }

            // Bullet damage
            targets[0].hit(25);

            return false;
        });

        // Remove defeated enemies
        this.enemies = this.enemies.filter(
            enemy => !enemy.dead
        );

        // Camera follows player
        this.camera = Math.max(
            0,
            Math.min(
                this.world.width - 1280,
                this.player.x - 450
            )
        );

        // Update interface
        this.ui.update(this.player);

        // Game over
        if (this.player.health <= 0) {
            this.setState('gameover');
        }
    }

    // DRAW GAME

    draw() {
        const c = this.c;
        const w = 1280;
        const h = 720;
        const t = this.time;

        c.clearRect(0, 0, w, h);

        // Sky
        let sky = c.createLinearGradient(0, 0, 0, h);

        sky.addColorStop(0, '#101b29');
        sky.addColorStop(0.65, '#a04f3d');
        sky.addColorStop(1, '#1a2027');

        c.fillStyle = sky;
        c.fillRect(0, 0, w, h);

        // Sun
        c.fillStyle = '#d99465';

        c.beginPath();
        c.arc(980, 210, 85, 0, Math.PI * 2);
        c.fill();

        // Animated city background
        for (let i = 0; i < 24; i++) {
            let x =
                ((i * 117 - t * 35) % 1500 + 1500)
                % 1500 - 100;

            let bh = 70 + (i * 73) % 240;

            c.fillStyle = i % 2
                ? '#28313a'
                : '#202832';

            c.fillRect(x, 470 - bh, 80, bh);

            // Building windows
            for (let j = 0; j < 4; j++) {
                c.fillStyle = '#65514a';

                c.fillRect(
                    x + 12 + j * 15,
                    490 - bh,
                    5,
                    9
                );
            }
        }

        // Main menu background
        if (this.state === 'menu') {
            this.drawTrain(c, t);
            return;
        }

        c.save();
        c.translate(-this.camera, 0);

        // Train interior
        c.fillStyle = '#303a40';
        c.fillRect(0, 105, this.world.width, 503);

        // Windows and furniture
        for (let x = 70; x < this.world.width; x += 270) {
            c.fillStyle = '#111b24';
            c.fillRect(x, 170, 220, 180);

            c.save();

            c.beginPath();
            c.rect(x + 8, 178, 204, 164);
            c.clip();

            c.fillStyle = '#64483f';
            c.fillRect(x, 178, 220, 164);

            // Moving scenery
            for (let i = 0; i < 7; i++) {
                c.fillStyle = '#263039';

                c.fillRect(
                    x + ((i * 48 - t * 110) % 280 + 280)
                    % 280 - 30,
                    220 + (i % 3) * 25,
                    38,
                    125
                );
            }

            c.restore();

            // Window frame
            c.strokeStyle = '#778080';
            c.lineWidth = 7;
            c.strokeRect(x, 170, 220, 180);

            // Lights
            c.fillStyle = '#b6a27c';
            c.fillRect(x + 75, 120, 70, 5);

            // Seats
            c.fillStyle = '#202b30';
            c.fillRect(x, 420, 160, 20);
            c.fillRect(x + 10, 440, 10, 60);
            c.fillRect(x + 140, 440, 10, 60);
        }

        // Floor
        c.fillStyle = '#151d23';
        c.fillRect(0, 608, this.world.width, 112);

        c.fillStyle = '#687174';
        c.fillRect(0, 608, this.world.width, 8);

        // Floor details
        for (let x = 0; x < this.world.width; x += 85) {
            c.strokeStyle = '#333d42';

            c.beginPath();
            c.moveTo(x, 620);
            c.lineTo(x - 45, 720);
            c.stroke();
        }

        // Draw enemies
        for (const enemy of this.enemies) {
            if (!enemy.dead) {
                enemy.draw(c);
            }
        }

        // Draw spitter projectiles
        for (const spit of this.spits) {
            if (!spit.dead) {
                spit.draw(c);
            }
        }

        // Draw player
        this.player.draw(c);

        c.restore();
    }

    // DRAW TRAIN IN MAIN MENU

    drawTrain(c, t) {
        c.fillStyle = '#151c22';
        c.fillRect(0, 540, 1280, 180);

        // Train cars
        for (let i = 0; i < 3; i++) {
            let x = 420 + i * 330;

            c.fillStyle = '#242e35';
            c.fillRect(x, 350, 310, 190);

            c.fillStyle = '#7d4035';
            c.fillRect(x, 480, 310, 12);

            // Train windows
            for (let j = 0; j < 4; j++) {
                c.fillStyle = '#b77a4c';

                c.fillRect(
                    x + 20 + j * 72,
                    380,
                    53,
                    60
                );

                c.fillStyle = '#423b38';

                c.fillRect(
                    x + 43 + j * 72,
                    380,
                    4,
                    60
                );
            }

            // Wheels
            for (const dx of [50, 250]) {
                c.fillStyle = '#0a1015';

                c.beginPath();
                c.arc(x + dx, 545, 30, 0, Math.PI * 2);
                c.fill();
            }
        }

        // Railway
        c.strokeStyle = '#7c7770';
        c.lineWidth = 5;

        c.beginPath();
        c.moveTo(0, 585);
        c.lineTo(1280, 585);
        c.stroke();

        // Animated particles
        for (let i = 0; i < 45; i++) {
            c.fillStyle = '#e7a366';
            c.globalAlpha = 0.2 + (i % 3) * 0.15;

            c.fillRect(
                ((i * 173 - t * 85) % 1280 + 1280) % 1280,
                100 + (i * 47) % 530,
                2,
                2
            );
        }

        c.globalAlpha = 1;
    }
}