import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed da tabela de raças de cavalos...');

  // Lista de raças de cavalos comuns
  const horseBreeds = [
    { name: 'Quarto de Milha' },
    { name: 'Puro Sangue Inglês' },
    { name: 'Árabe' },
    { name: 'Mangalarga Marchador' },
    { name: 'Mangalarga Paulista' },
    { name: 'Campolina' },
    { name: 'Crioulo' },
    { name: 'Appaloosa' },
    { name: 'Paint Horse' },
    { name: 'Andaluz' },
    { name: 'Lusitano' },
    { name: 'Friesian' },
    { name: 'Pônei' },
    { name: 'Bretão' },
    { name: 'Percheron' },
    { name: 'Clydesdale' },
    { name: 'Shire' },
    { name: 'Haflinger' },
    { name: 'Akhal-Teke' },
    { name: 'Morgan' },
    { name: 'Sela Francesa' },
    { name: 'Hanoveriano' },
    { name: 'Holsteiner' },
    { name: 'Oldenburg' },
    { name: 'Westfalen' },
    { name: 'Trakehner' },
    { name: 'Puro Sangue Lusitano' },
    { name: 'Pônei Shetland' },
    { name: 'Pônei Welsh' },
    { name: 'Mustang' },
    { name: 'Lipizzano' },
    { name: 'Pantaneiro' },
    { name: 'Nordestino' },
    { name: 'Marajoara' },
    { name: 'Lavradeiro' },
    { name: 'Campeiro' },
    { name: 'Brasileiro de Hipismo' },
    { name: 'Pêga' },
    { name: 'Pampa' },
    { name: 'Outro' }
  ];

  // Verificar se já existem raças no banco
  const existingBreeds = await prisma.breed.findMany();
  console.log(`Encontradas ${existingBreeds.length} raças já cadastradas.`);

  // Filtrar apenas raças que ainda não existem
  const existingBreedNames = existingBreeds.map(breed => breed.name.toLowerCase());
  const newBreeds = horseBreeds.filter(
    breed => !existingBreedNames.includes(breed.name.toLowerCase())
  );

  if (newBreeds.length === 0) {
    console.log('Todas as raças já estão cadastradas no banco de dados.');
    return;
  }

  // Inserir novas raças
  const result = await prisma.breed.createMany({
    data: newBreeds,
    skipDuplicates: true,
  });

  console.log(`✅ ${result.count} novas raças de cavalos foram adicionadas ao banco de dados.`);
}

main()
  .catch((e) => {
    console.error('Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
