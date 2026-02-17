import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding started...');

  await prisma.weather.createMany({
    data: [
      {
        city: 'Delhi',
        temperature: 30.5,
        description: 'Clear Sky',
        humidity: 45,
        windSpeed: 5.2,
      },
      {
        city: 'Mumbai',
        temperature: 28.2,
        description: 'Humid',
        humidity: 70,
        windSpeed: 3.8,
      },
      {
        city: 'Bangalore',
        temperature: 24.0,
        description: 'Cloudy',
        humidity: 60,
        windSpeed: 4.5,
      },
    ],
  });

  console.log('✅ Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error while seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
