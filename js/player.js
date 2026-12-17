
export class Player {
    constructor() {
        this.x = 170;
        this.y = 530;

        this.w = 38;
        this.h = 78;

        this.vy = 0;
        this.health = 100;

        this.ammo = 12;
        this.reserve = 48;

        this.facing = 1;
        this.cooldown = 0;
        this.reload = 0;

        this.grounded = true;
        this.walk = 0;

        this.bullets = [];
    }

    // Receive damage
    damage(amount) {
        this.health = Math.max(0, this.health - amount);
    }

    update(dt, input, world) {
        // Movement
        const dir =
            Number(input.down('KeyD', 'ArrowRight')) -
            Number(input.down('KeyA', 'ArrowLeft'));

        if (dir) {
            this.facing = dir;
        }

        this.x = Math.max(
            35,
            Math.min(
                world.width - this.w - 35,
                this.x + dir * 300 * dt
            )
        );

        this.walk += Math.abs(dir) * dt * 13;

        // Jump
        if (this.grounded && input.hit('Space')) {
            this.vy = -650;
            this.grounded = false;
        }

        // Gravity
        this.vy += 1700 * dt;
        this.y += this.vy * dt;

        if (this.y + this.h >= world.floor) {
            this.y = world.floor - this.h;
            this.vy = 0;
            this.grounded = true;
        }

        // Shooting cooldown
        this.cooldown = Math.max(0, this.cooldown - dt);

        // Reload
        if (
            input.hit('KeyR') &&
            this.ammo < 12 &&
            this.reserve &&
            this.reload === 0
        ) {
            this.reload = 1.1;
        }

        if (this.reload > 0) {
            this.reload -= dt;

            if (this.reload <= 0) {
                this.reload = 0;

                const n = Math.min(
                    12 - this.ammo,
                    this.reserve
                );

                this.ammo += n;
                this.reserve -= n;
            }
        }

        // Shooting
        if (
            input.down('KeyF') &&
            this.ammo > 0 &&
            !this.reload &&
            !this.cooldown
        ) {
            this.ammo--;
            this.cooldown = 0.19;

            this.bullets.push({
                x: this.x + this.w / 2 + this.facing * 38,
                y: this.y + 38,
                vx: this.facing * 1000
            });

            world.onShot?.();
        }

        // Update bullets
        for (const b of this.bullets) {
            b.previousX = b.x;
            b.x += b.vx * dt;
        }

        // Remove bullets outside the world
        this.bullets = this.bullets.filter(
            b => b.x > 0 && b.x < world.width
        );
    }

    draw(c) {
        c.save();

        c.translate(this.x + this.w / 2, this.y);
        c.scale(this.facing, 1);

        const stride = Math.sin(this.walk) * 7;

        // Legs
        c.fillStyle = '#11171c';
        c.fillRect(-16, 48, 13, 29 + stride);
        c.fillRect(3, 48, 13, 29 - stride);

        // Body
        c.fillStyle = '#596568';
        c.fillRect(-20, 20, 40, 33);

        c.fillStyle = '#26383c';
        c.fillRect(-19, 23, 12, 31);

        // Head
        c.fillStyle = '#b99a80';
        c.fillRect(-12, 3, 24, 20);

        // Helmet
        c.fillStyle = '#3a4648';
        c.fillRect(-17, 0, 32, 9);

        // Eye
        c.fillStyle = '#e6b16e';
        c.fillRect(6, 11, 7, 4);

        // Weapon
        c.fillStyle = '#819092';
        c.fillRect(7, 30, 25, 10);

        c.fillStyle = '#303940';
        c.fillRect(26, 28, 23, 8);

        // Muzzle flash
        if (this.cooldown > 0.13) {
            c.fillStyle = '#ffcf78';
            c.fillRect(49, 27, 14, 10);
        }

        c.restore();

        // Bullets
        c.fillStyle = '#ffd88d';

        for (const b of this.bullets) {
            c.fillRect(b.x, b.y, 13, 3);
        }
    }
}
