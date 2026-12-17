// Small code keypad and electricity puzzle.

export class Puzzles {
    constructor(game) {
        this.game = game;
        this.root = document.getElementById('puzzle');
        this.current = null;
        this.onKey = event => {
            if (event.code === 'Escape') this.close();
            if (this.current && this.current.type === 'code' && /^[0-9]$/.test(event.key)) {
                this.press(event.key);
            }
        };
    }

    get isOpen() {
        return this.current !== null;
    }

    open(definition, onSolved) {
        this.close();
        this.current = { type: definition.type, definition, onSolved, solved: false, entry: '', switches: [false, false, false] };
        this.root.classList.remove('hidden');

        if (definition.type === 'code') this.showCode(definition);
        else this.showBreaker(definition);

        window.addEventListener('keydown', this.onKey);
    }

    close() {
        if (this.current && !this.current.solved) this.game.puzzleUsed = false;
        window.removeEventListener('keydown', this.onKey);
        if (this.root) {
            this.root.classList.add('hidden');
            this.root.innerHTML = '';
        }
        this.current = null;
    }

    showCode(definition) {
        this.root.innerHTML = `
            <div class="puzzle-card">
                <h2>ACCESS KEYPAD</h2>
                <p>${definition.hint || 'Enter the access code.'}</p>
                <div id="puzzleDisplay" class="puzzle-display">_ _ _ _</div>
                <div class="puzzle-buttons">
                    ${[1,2,3,4,5,6,7,8,9,'C',0,'B'].map(n => `<button data-key="${n}">${n === 'C' ? 'CLR' : n === 'B' ? '⌫' : n}</button>`).join('')}
                </div>
                <p id="puzzleMessage"></p>
                <button id="puzzleClose">CLOSE</button>
            </div>`;
        this.root.querySelectorAll('[data-key]').forEach(button => {
            button.addEventListener('click', () => this.press(button.dataset.key));
        });
        this.root.querySelector('#puzzleClose').addEventListener('click', () => this.close());
    }

    press(key) {
        if (!this.current || this.current.solved || this.current.type !== 'code') return;
        const code = this.current.definition.code;
        if (key === 'C') this.current.entry = '';
        else if (key === 'B') this.current.entry = this.current.entry.slice(0, -1);
        else if (/^[0-9]$/.test(key) && this.current.entry.length < code.length) this.current.entry += key;

        this.root.querySelector('#puzzleDisplay').textContent = this.current.entry.padEnd(code.length, '_').split('').join(' ');
        if (this.current.entry.length === code.length) {
            if (this.current.entry === code) this.solve('ACCESS GRANTED');
            else {
                this.root.querySelector('#puzzleMessage').textContent = 'ACCESS DENIED';
                this.current.entry = '';
                setTimeout(() => {
                    if (this.current) this.root.querySelector('#puzzleDisplay').textContent = '_ '.repeat(code.length).trim();
                }, 500);
            }
        }
    }

    showBreaker(definition) {
        this.root.innerHTML = `
            <div class="puzzle-card">
                <h2>RESTORE POWER</h2>
                <p>${definition.hint || 'Turn on all three switches.'}</p>
                <div class="puzzle-buttons">
                    <button data-switch="0">SWITCH 1</button>
                    <button data-switch="1">SWITCH 2</button>
                    <button data-switch="2">SWITCH 3</button>
                </div>
                <p id="puzzleMessage">All switches are OFF.</p>
                <button id="puzzleClose">CLOSE</button>
            </div>`;
        this.root.querySelectorAll('[data-switch]').forEach(button => {
            button.addEventListener('click', () => this.toggleSwitch(Number(button.dataset.switch)));
        });
        this.root.querySelector('#puzzleClose').addEventListener('click', () => this.close());
    }

    toggleSwitch(index) {
        if (!this.current || this.current.solved) return;
        this.current.switches[index] = !this.current.switches[index];
        const buttons = this.root.querySelectorAll('[data-switch]');
        this.current.switches.forEach((on, i) => {
            buttons[i].style.background = on ? '#557b59' : '';
        });
        if (this.current.switches.every(Boolean)) this.solve('POWER RESTORED');
        else this.root.querySelector('#puzzleMessage').textContent = 'Keep trying. All switches must be ON.';
    }

    solve(message) {
        if (!this.current || this.current.solved) return;
        this.current.solved = true;
        this.root.querySelector('#puzzleMessage').textContent = message;
        const callback = this.current.onSolved;
        setTimeout(() => {
            this.close();
            callback();
        }, 700);
    }
}
