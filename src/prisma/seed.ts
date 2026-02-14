import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const data = [
    { city: 'Delhi', temperature: 25, description: 'clear sky' },
    { city: 'Mumbai', temperature: 28, description: 'clouds' },
    { city: 'Noida', temperature: 26, description: 'clear sky' },
    { city: 'Bengaluru', temperature: 22, description: 'rain' },
    { city: 'Kolkata', temperature: 27, description: 'haze' },
  ];

  await prisma.weather.createMany({ data });
}

main()
  .catch(() => Promise.resolve())
  .finally(async () => {
    await prisma.$disconnect();
  });
