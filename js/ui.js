
const $ = id => document.getElementById(id);

export class UI {
    constructor(game) {
        this.game = game;

        // Start game
        $('play').onclick = () => game.start();

        // Pause game
        $('pause').onclick = () => {
            if (game.state === 'playing') {
                game.setState('paused');
            }
        };

        // Controls
        $('controls').onclick = () => {
            this.panel(
                'HOW TO PLAY',
                'A / D or arrows — move<br>' +
                'Space — jump<br>' +
                'F — fire<br>' +
                'R — reload<br>' +
                'Escape — pause'
            );
        };

        // Settings
        $('settings').onclick = () => {
            this.panel(
                'SETTINGS',
                '<label>Sound <input id="sound" type="checkbox"></label>'
            );

            $('sound').checked = game.sound;

            $('sound').onchange = e => {
                game.sound = e.target.checked;
            };
        };

        // Back and resume button
        $('back').onclick = () => {
            if (game.state === 'paused') {
                game.resume();
            } else {
                game.menu();
            }
        };
    }

    // Display menu panel
    panel(title, body, button = 'BACK') {
        $('menu').classList.add('hidden');
        $('panel').classList.remove('hidden');

        $('panelTitle').textContent = title;
        $('panelBody').innerHTML = body;
        $('back').textContent = button;
    }

    // Update game state
    state(state) {
        $('menu').classList.toggle(
            'hidden',
            state !== 'menu'
        );

        $('panel').classList.add('hidden');

        $('hud').classList.toggle(
            'hidden',
            state !== 'playing'
        );

        $('hint').classList.toggle(
            'hidden',
            state !== 'playing'
        );

        // Pause screen
        if (state === 'paused') {
            this.panel(
                'JOURNEY PAUSED',
                'The train is still moving.',
                'RESUME'
            );
        }

        // Game over screen
        if (state === 'gameover') {
            this.panel(
                'SIGNAL LOST',
                'Your journey has ended.',
                'MAIN MENU'
            );
        }

        // Victory screen
        if (state === 'victory') {
            this.panel(
                'SAFE STATION',
                'You survived.',
                'MAIN MENU'
            );
        }
    }

    // Update health and ammunition
    update(p) {
        $('health').style.width = p.health + '%';

        $('hp').textContent = p.health + ' / 100';

        $('ammo').textContent = p.reload
            ? 'RELOADING'
            : p.ammo + ' / ' + p.reserve;
    }
}
