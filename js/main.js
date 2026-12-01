import { Game } from './game.js';
import { Input } from './input.js';

const input = new Input();
const game = new Game(document.getElementById('world'), input);

let last = performance.now();

function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    game.update(dt);
    game.draw();

    input.endFrame();

    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
