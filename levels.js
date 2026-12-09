// Each level represents a different wagon of the same train.

export const LEVELS = [
    {
        name: 'Passenger Wagon',
        mission: 'Clear the passenger wagon and unlock the door.',
        enemies: [
            { type: 'shambler', x: 700 },
            { type: 'shambler', x: 1250 }
        ],
        pickups: [
            { kind: 'ammo', x: 430, amount: 12 },
            { kind: 'medkit', x: 1050 }
        ],
        puzzle: { type: 'code', code: '1204', hint: 'The date is written on the passenger notice.' }
    },
    {
        name: 'Cargo Wagon',
        mission: 'Search the cargo and defeat the faster infected.',
        enemies: [
            { type: 'crawler', x: 650 },
            { type: 'shambler', x: 1050 },
            { type: 'crawler', x: 1550 }
        ],
        pickups: [
            { kind: 'scrap', x: 420, amount: 2 },
            { kind: 'ammo', x: 1300, amount: 12 }
        ],
        puzzle: { type: 'breaker', hint: 'Turn on all three switches.' }
    },
    {
        name: 'Medical Wagon',
        mission: 'Find medical supplies and survive the acid spitter.',
        enemies: [
            { type: 'shambler', x: 650 },
            { type: 'spitter', x: 1200 },
            { type: 'crawler', x: 1650 }
        ],
        pickups: [
            { kind: 'cloth', x: 480, amount: 2 },
            { kind: 'chem', x: 900, amount: 1 },
            { kind: 'medkit', x: 1500 }
        ],
        puzzle: { type: 'code', code: '3412', hint: 'Check the labels on the medical boxes.' }
    },
    {
        name: 'Maintenance Wagon',
        mission: 'Collect spare parts and clear the maintenance wagon.',
        enemies: [
            { type: 'crawler', x: 650 },
            { type: 'brute', x: 1200 },
            { type: 'spitter', x: 1700 }
        ],
        pickups: [
            { kind: 'parts', x: 500, amount: 2 },
            { kind: 'scrap', x: 950, amount: 3 },
            { kind: 'ammo', x: 1500, amount: 12 }
        ],
        puzzle: { type: 'breaker', hint: 'Restore power to open the next door.' }
    },
    {
        name: 'Engine Wagon',
        mission: 'Defeat the last monsters and open the engine room exit.',
        enemies: [
            { type: 'brute', x: 800 },
            { type: 'spitter', x: 1350 },
            { type: 'brute', x: 1750, scale: 1.2 }
        ],
        pickups: [
            { kind: 'parts', x: 500, amount: 2 },
            { kind: 'ammo', x: 1100, amount: 12 },
            { kind: 'medkit', x: 1550 }
        ],
        puzzle: { type: 'code', code: '0524', hint: 'Enter the final access code.' }
    }
];

export function getLevel(index) {
    return LEVELS[index] || null;
}
