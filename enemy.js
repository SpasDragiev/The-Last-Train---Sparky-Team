// Enemy types and simple enemy behaviour.

export const ENEMY_TYPES = {
    shambler: {
        hp: 60, speed: 75, w: 40, h: 76, damage: 10,
        range: 48, cooldown: 1.2, aggro: 650, color: '#566a52'
    },
    crawler: {
        hp: 36, speed: 145, w: 50, h: 46, damage: 7,
        range: 42, cooldown: 0.8, aggro: 800, color: '#6b4e57'
    },
    spitter: {
        hp: 55, speed: 55, w: 44, h: 78, damage: 9,
        range: 380, cooldown: 2.4, aggro: 850, color: '#4f6a4a',
        ranged: true
    },
    brute: {
        hp: 180, speed: 45, w: 72, h: 105, damage: 20,
        range: 70, cooldown: 1.8, aggro: 700, color: '#4a4045'
    }
};

function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
        a.y < b.y + b.h && a.y + a.h > b.y;
}

export class Spit {
    constructor(x, y, direction, damage) {
        this.x = x;
        this.y = y;
        this.vx = direction * 360;
        this.damage = damage;
        this.dead = false;
    }

    update(dt, player, world) {
        this.x += this.vx * dt;
        const box = { x: this.x - 7, y: this.y - 7, w: 14, h: 14 };

        if (this.x < 0 || this.x > world.width) {
            this.dead = true;
        } else if (overlap(box, player)) {
            player.damage(this.damage);
            this.dead = true;
        }
    }

    draw(c) {
        c.fillStyle = '#9be84a';
        c.beginPath();
        c.arc(this.x, this.y, 7, 0, Math.PI * 2);
        c.fill();
    }
}

export class Enemy {
    constructor(type, x, scale = 1) {
        const data = ENEMY_TYPES[type] || ENEMY_TYPES.shambler;
        this.type = type;
        this.data = data;
        this.x = x;
        this.y = 608 - data.h;
        this.w = data.w;
        this.h = data.h;
        this.maxHp = Math.round(data.hp * scale);
        this.hp = this.maxHp;
        this.damage = Math.round(data.damage * scale);
        this.cooldown = 0.7;
        this.dead = false;
        this.facing = -1;
    }

    hit(amount) {
        this.hp = Math.max(0, this.hp - amount);
        if (this.hp === 0) this.dead = true;
        return this.dead;
    }

    update(dt, player) {
        if (this.dead) return null;

        this.cooldown = Math.max(0, this.cooldown - dt);
        const distance = (player.x + player.w / 2) - (this.x + this.w / 2);
        const absDistance = Math.abs(distance);
        this.facing = distance >= 0 ? 1 : -1;

        if (absDistance > this.data.aggro) return null;

        if (this.data.ranged) {
            if (absDistance > 300) {
                this.x += this.facing * this.data.speed * dt;
            }
            if (absDistance < 650 && this.cooldown === 0) {
                this.cooldown = this.data.cooldown;
                return new Spit(this.x + this.w / 2, this.y + 35, this.facing, this.damage);
            }
        } else if (absDistance > this.data.range) {
            this.x += this.facing * this.data.speed * dt;
        } else if (this.cooldown === 0) {
            this.cooldown = this.data.cooldown;
            player.damage(this.damage);
        }

        return null;
    }

    draw(c) {
        if (this.dead) return;
        c.fillStyle = this.data.color;
        c.fillRect(this.x, this.y, this.w, this.h);
        c.fillStyle = '#d9d4c8';
        c.fillRect(this.x + (this.facing > 0 ? this.w - 13 : 7), this.y + 18, 6, 6);
        c.fillStyle = '#251f20';
        c.fillRect(this.x, this.y - 12, this.w, 5);
        c.fillStyle = '#c94d45';
        c.fillRect(this.x, this.y - 12, this.w * (this.hp / this.maxHp), 5);
    }
}
