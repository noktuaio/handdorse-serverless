import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed do banco de dados...');

  // Lista de raças de cavalos
  const horseBreeds = [
    'Quarto de Milha', 'Puro Sangue Inglês', 'Árabe', 'Mangalarga Marchador',
    'Mangalarga Paulista', 'Campolina', 'Crioulo', 'Appaloosa', 'Paint Horse',
    'Andaluz', 'Lusitano', 'Friesian', 'Pônei', 'Bretão', 'Percheron',
    'Clydesdale', 'Shire', 'Haflinger', 'Akhal-Teke', 'Morgan', 'Sela Francesa',
    'Hanoveriano', 'Holsteiner', 'Oldenburg', 'Westfalen', 'Trakehner',
    'Puro Sangue Lusitano', 'Pônei Shetland', 'Pônei Welsh', 'Mustang',
    'Lipizzano', 'Pantaneiro', 'Nordestino', 'Marajoara', 'Lavradeiro',
    'Campeiro', 'Brasileiro de Hipismo', 'Pêga', 'Pampa', 'Outro'
  ];

  // Lista de tipos de tratamentos
  const treatmentTypes = [
    'Vacinação', 'Vermifugação', 'Casqueamento', 'Ferrageamento',
    'Consulta Veterinária', 'Exame de Sangue', 'Radiografia', 'Ultrassonografia',
    'Odontologia', 'Fisioterapia', 'Acupuntura', 'Quiropraxia', 'Medicação',
    'Cirurgia', 'Suplementação', 'Banho', 'Tosa', 'Limpeza de Baias', 'Outro'
  ];

  // Lista de tipos de reprodução
  const reproductionTypes = [
    'Monta Natural', 'Inseminação Artificial', 'Transferência de Embrião',
    'Diagnóstico de Gestação', 'Parto', 'Exame Ginecológico', 'Exame Andrológico',
    'Coleta de Sêmen', 'Congelamento de Sêmen', 'Desmame', 'Outro'
  ];

  // Inserir raças
  console.log('Inserindo raças de cavalos...');
  for (const breed of horseBreeds) {
    // Verificar se a raça já existe
    const existingBreed = await prisma.breed.findFirst({
      where: {
        name: {
          equals: breed,
          mode: 'insensitive' // Case-insensitive
        }
      }
    });

    if (!existingBreed) {
      await prisma.breed.create({
        data: { name: breed }
      });
      console.log(`Raça adicionada: ${breed}`);
    } else {
      console.log(`Raça já existe: ${breed}`);
    }
  }

  // Inserir tipos de tratamentos
  console.log('\nInserindo tipos de tratamentos...');
  for (const type of treatmentTypes) {
    // Verificar se o tipo já existe
    const existingType = await prisma.treatmentType.findFirst({
      where: {
        name: {
          equals: type,
          mode: 'insensitive' // Case-insensitive
        }
      }
    });

    if (!existingType) {
      await prisma.treatmentType.create({
        data: { name: type }
      });
      console.log(`Tipo de tratamento adicionado: ${type}`);
    } else {
      console.log(`Tipo de tratamento já existe: ${type}`);
    }
  }

  // Inserir tipos de reprodução
  console.log('\nInserindo tipos de reprodução...');
  for (const type of reproductionTypes) {
    // Verificar se o tipo já existe
    const existingType = await prisma.reproductionType.findFirst({
      where: {
        name: {
          equals: type,
          mode: 'insensitive' // Case-insensitive
        }
      }
    });

    if (!existingType) {
      await prisma.reproductionType.create({
        data: { name: type }
      });
      console.log(`Tipo de reprodução adicionado: ${type}`);
    } else {
      console.log(`Tipo de reprodução já existe: ${type}`);
    }
  }

  console.log('\n✅ Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error('Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });