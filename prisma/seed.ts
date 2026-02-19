import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Seed start...');

    const logs = [
        { city: 'Delhi', action: 'CACHE_ADD', details: 'Initial setup' },
        { city: 'Mumbai', action: 'CACHE_USE', details: 'User requested weather' },
        { city: 'Bangalore', action: 'CACHE_DELETE', details: 'Expired data cleared' },
    ];

    for (const log of logs) {
        await prisma.weatherLog.create({
            data: log,
        });
    }

    console.log('Seed complete!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
