export class Input {
    constructor() {
        this.keys = new Set();
        this.pressed = new Set();

        window.addEventListener('keydown', e => {
            if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(e.code)) {
                e.preventDefault();
            }

            if (!this.keys.has(e.code)) {
                this.pressed.add(e.code);
            }

            this.keys.add(e.code);
        });

        window.addEventListener('keyup', e => {
            this.keys.delete(e.code);
        });

        window.addEventListener('blur', () => {
            this.keys.clear();
            this.pressed.clear();
        });
    }

    down(...codes) {
        return codes.some(c => this.keys.has(c));
    }

    hit(code) {
        return this.pressed.has(code);
    }

    endFrame() {
        this.pressed.clear();
    }
}
