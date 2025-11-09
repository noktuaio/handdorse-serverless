import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create associations
  console.log('Creating associations...');
  const abcch = await prisma.association.upsert({
    where: { id: 'abcch-1' },
    update: {},
    create: {
      id: 'abcch-1',
      name: 'ABCCH - Associação Brasileira dos Criadores do Cavalo Crioulo',
    },
  });

  const abqm = await prisma.association.upsert({
    where: { id: 'abqm-1' },
    update: {},
    create: {
      id: 'abqm-1',
      name: 'ABQM - Associação Brasileira do Quarto de Milha',
    },
  });

  // Create breeds
  console.log('Creating breeds...');
  const crioulo = await prisma.breed.upsert({
    where: { id: 'breed-crioulo' },
    update: {},
    create: {
      id: 'breed-crioulo',
      name: 'Crioulo',
      associationId: abcch.id,
    },
  });

  const quartoMilha = await prisma.breed.upsert({
    where: { id: 'breed-quarto-milha' },
    update: {},
    create: {
      id: 'breed-quarto-milha',
      name: 'Quarto de Milha',
      associationId: abqm.id,
    },
  });

  const mangalarga = await prisma.breed.upsert({
    where: { id: 'breed-mangalarga' },
    update: {},
    create: {
      id: 'breed-mangalarga',
      name: 'Mangalarga Marchador',
    },
  });

  const psi = await prisma.breed.upsert({
    where: { id: 'breed-psi' },
    update: {},
    create: {
      id: 'breed-psi',
      name: 'Puro Sangue Inglês',
    },
  });

  // Create treatment types
  console.log('Creating treatment types...');
  const treatmentTypes = [
    'Vermifugação',
    'Vacinação',
    'Casqueamento',
    'Exame Veterinário',
    'Medicação',
    'Curativo',
    'Suplementação',
    'Fisioterapia',
  ];

  for (const name of treatmentTypes) {
    await prisma.treatmentType.upsert({
      where: { id: `treatment-${name.toLowerCase().replace(/\s+/g, '-')}` },
      update: {},
      create: {
        id: `treatment-${name.toLowerCase().replace(/\s+/g, '-')}`,
        name,
      },
    });
  }

  // Create reproduction types
  console.log('Creating reproduction types...');
  const reproductionTypes = [
    'Monta Natural',
    'Inseminação Artificial',
    'Transferência de Embrião',
    'Fertilização in Vitro',
    'Parto',
    'Aborto',
    'Diagnóstico de Gestação',
  ];

  for (const name of reproductionTypes) {
    await prisma.reproductionType.upsert({
      where: { id: `reproduction-${name.toLowerCase().replace(/\s+/g, '-')}` },
      update: {},
      create: {
        id: `reproduction-${name.toLowerCase().replace(/\s+/g, '-')}`,
        name,
      },
    });
  }

  // Create demo user
  console.log('Creating demo user...');
  const hashedPassword = await bcrypt.hash('123456', 12);
  
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@handhorseapi.com' },
    update: {},
    create: {
      name: 'Usuário Demo',
      email: 'demo@handhorseapi.com',
      password: hashedPassword,
    },
  });

  // Create sample animals
  console.log('Creating sample animals...');
  const animals = [
    {
      id: 'animal-1',
      name: 'Trovão',
      breedId: crioulo.id,
      sex: 'male' as const,
      birthDate: new Date('2020-03-15'),
      father: 'Relâmpago da Estância',
      mother: 'Estrela do Campo',
      progeny: 'Linhagem premiada',
    },
    {
      id: 'animal-2',
      name: 'Lua Nova',
      breedId: quartoMilha.id,
      sex: 'female' as const,
      birthDate: new Date('2019-08-22'),
      father: 'Thunder Strike',
      mother: 'Golden Moon',
      progeny: 'Linhagem americana',
    },
    {
      id: 'animal-3',
      name: 'Ventania',
      breedId: mangalarga.id,
      sex: 'female' as const,
      birthDate: new Date('2021-01-10'),
      father: 'Vento Sul',
      mother: 'Brisa da Manhã',
    },
  ];

  for (const animalData of animals) {
    await prisma.animal.upsert({
      where: { id: animalData.id },
      update: {},
      create: {
        ...animalData,
        userId: demoUser.id,
      },
    });
  }

  // Create sample treatments
  console.log('Creating sample treatments...');
  const vermifugacao = await prisma.treatmentType.findFirst({
    where: { name: 'Vermifugação' },
  });

  const vacinacao = await prisma.treatmentType.findFirst({
    where: { name: 'Vacinação' },
  });

  if (vermifugacao && vacinacao) {
    await prisma.treatment.createMany({
      data: [
        {
          animalId: 'animal-1',
          treatmentTypeId: vermifugacao.id,
          date: new Date('2024-01-15'),
          notes: 'Vermífugo Eqvalan - dose única',
        },
        {
          animalId: 'animal-1',
          treatmentTypeId: vacinacao.id,
          date: new Date('2024-02-01'),
          notes: 'Vacina contra influenza equina',
        },
        {
          animalId: 'animal-2',
          treatmentTypeId: vermifugacao.id,
          date: new Date('2024-01-20'),
          notes: 'Vermífugo Panacur - 5 dias consecutivos',
        },
      ],
      skipDuplicates: true,
    });
  }

  // Create sample reproductions
  console.log('Creating sample reproductions...');
  const montaNatural = await prisma.reproductionType.findFirst({
    where: { name: 'Monta Natural' },
  });

  const inseminacao = await prisma.reproductionType.findFirst({
    where: { name: 'Inseminação Artificial' },
  });

  if (montaNatural && inseminacao) {
    await prisma.reproduction.createMany({
      data: [
        {
          animalId: 'animal-2',
          reproductionTypeId: montaNatural.id,
          date: new Date('2024-03-01'),
          stallion: 'Campeão do Oeste',
          mare: 'Lua Nova',
          expectedDate: new Date('2025-02-15'),
          notes: 'Primeira cobertura da temporada',
        },
        {
          animalId: 'animal-3',
          reproductionTypeId: inseminacao.id,
          date: new Date('2024-02-15'),
          stallion: 'Imperador',
          mare: 'Ventania',
          expectedDate: new Date('2025-01-30'),
          notes: 'Sêmen congelado importado',
        },
      ],
      skipDuplicates: true,
    });
  }

  // Create sample awards
  console.log('Creating sample awards...');
  await prisma.award.createMany({
    data: [
      {
        animalId: 'animal-1',
        title: 'Campeão Jovem Macho',
        description: 'Primeiro lugar na categoria jovem macho',
        date: new Date('2023-09-15'),
        position: '1º Lugar',
        location: 'Expointer - Esteio/RS',
      },
      {
        animalId: 'animal-1',
        title: 'Grande Campeão',
        description: 'Grande Campeão da raça Crioula',
        date: new Date('2023-10-20'),
        position: 'Grande Campeão',
        location: 'Freio de Ouro - Esteio/RS',
      },
      {
        animalId: 'animal-2',
        title: 'Reservada Campeã',
        description: 'Segunda colocação na categoria éguas',
        date: new Date('2023-08-10'),
        position: '2º Lugar',
        location: 'Rodeio de Barretos/SP',
      },
    ],
    skipDuplicates: true,
  });

  // Create sample finance entries
  console.log('Creating sample finance entries...');
  await prisma.financeEntry.createMany({
    data: [
      {
        userId: demoUser.id,
        type: 'expense',
        amount: 250.00,
        description: 'Vermífugo para todos os animais',
        date: new Date('2024-01-15'),
      },
      {
        userId: demoUser.id,
        type: 'expense',
        amount: 180.00,
        description: 'Vacinas - Influenza equina',
        date: new Date('2024-02-01'),
      },
      {
        userId: demoUser.id,
        type: 'expense',
        amount: 120.00,
        description: 'Ração premium - 1 saco',
        date: new Date('2024-02-05'),
      },
      {
        userId: demoUser.id,
        type: 'income',
        amount: 5000.00,
        description: 'Venda de potro',
        date: new Date('2024-01-20'),
      },
      {
        userId: demoUser.id,
        type: 'income',
        amount: 800.00,
        description: 'Cobertura - Trovão',
        date: new Date('2024-03-01'),
      },
      {
        userId: demoUser.id,
        type: 'expense',
        amount: 350.00,
        description: 'Casqueamento - 3 animais',
        date: new Date('2024-02-28'),
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Database seeding completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`- Created ${await prisma.association.count()} associations`);
  console.log(`- Created ${await prisma.breed.count()} breeds`);
  console.log(`- Created ${await prisma.treatmentType.count()} treatment types`);
  console.log(`- Created ${await prisma.reproductionType.count()} reproduction types`);
  console.log(`- Created ${await prisma.user.count()} users`);
  console.log(`- Created ${await prisma.animal.count()} animals`);
  console.log(`- Created ${await prisma.treatment.count()} treatments`);
  console.log(`- Created ${await prisma.reproduction.count()} reproductions`);
  console.log(`- Created ${await prisma.award.count()} awards`);
  console.log(`- Created ${await prisma.financeEntry.count()} finance entries`);
  
  console.log('\n🔐 Demo User Credentials:');
  console.log('Email: demo@handhorseapi.com');
  console.log('Password: 123456');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
