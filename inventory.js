// Simple inventory, pickups, crafting and train repair.

export const MAX_RESERVE = 120;
export const MAX_MEDKITS = 5;

export const ITEMS = {
    ammo: { label: 'Ammo', color: '#e0b84a', icon: 'A' },
    medkit: { label: 'Medkit', color: '#f2f2f2', icon: '+' },
    scrap: { label: 'Scrap', color: '#9aa6ab', icon: 'S' },
    parts: { label: 'Spare parts', color: '#e08a3c', icon: 'P' },
    cloth: { label: 'Cloth', color: '#d8c9a3', icon: 'C' },
    chem: { label: 'Chemicals', color: '#5fe0a0', icon: 'X' }
};

export const RECIPES = {
    medkit: { cost: { cloth: 2, chem: 1 } },
    ammo: { cost: { scrap: 3, parts: 1 } }
};

export function makePickup(spec) {
    return {
        kind: spec.kind,
        amount: spec.amount || 1,
        x: spec.x,
        y: 608 - 30,
        w: 28,
        h: 28,
        taken: false
    };
}

export class Inventory {
    constructor() {
        this.resources = { scrap: 0, parts: 0, cloth: 0, chem: 0 };
        this.medkits = 0;
    }

    add(kind, amount, player) {
        if (kind === 'ammo') {
            const added = Math.min(amount, MAX_RESERVE - player.reserve);
            player.reserve += added;
            return added > 0 ? '+' + added + ' ammo' : null;
        }
        if (kind === 'medkit') {
            if (this.medkits >= MAX_MEDKITS) return null;
            this.medkits += amount;
            return '+Medkit';
        }
        if (this.resources[kind] === undefined) return null;
        this.resources[kind] += amount;
        return '+' + amount + ' ' + ITEMS[kind].label;
    }

    useMedkit(player) {
        if (this.medkits <= 0 || player.health >= 100) return false;
        this.medkits--;
        player.health = Math.min(100, player.health + 40);
        return true;
    }

    craft(kind, player) {
        const recipe = RECIPES[kind];
        if (!recipe) return false;

        if (kind === 'medkit' && this.medkits >= MAX_MEDKITS) return false;
        if (kind === 'ammo' && player.reserve >= MAX_RESERVE) return false;
        for (const item in recipe.cost) {
            if (this.resources[item] < recipe.cost[item]) return false;
        }
        for (const item in recipe.cost) {
            this.resources[item] -= recipe.cost[item];
        }

        if (kind === 'medkit') {
            this.medkits++;
        } else if (kind === 'ammo') {
            player.reserve = Math.min(MAX_RESERVE, player.reserve + 12);
        }
        return true;
    }

    repairTrain() {
        if (this.resources.parts < 2 || this.resources.scrap < 3) return false;
        this.resources.parts -= 2;
        this.resources.scrap -= 3;
        return true;
    }
}

export function collectPickup(game, pickup) {
    if (pickup.taken) return null;
    const result = game.inventory.add(pickup.kind, pickup.amount, game.player);
    if (result) pickup.taken = true;
    return result;
}

export function drawPickup(c, pickup, time) {
    if (pickup.taken) return;
    const item = ITEMS[pickup.kind];
    const y = pickup.y + Math.sin(time * 3 + pickup.x) * 3;
    c.fillStyle = item.color;
    c.fillRect(pickup.x + 2, y + 2, 24, 24);
    c.fillStyle = '#10161b';
    c.font = 'bold 16px system-ui';
    c.textAlign = 'center';
    c.fillText(item.icon, pickup.x + 14, y + 20);
    c.textAlign = 'left';
}
