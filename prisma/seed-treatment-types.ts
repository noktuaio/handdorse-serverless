import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed da tabela de tipos de tratamentos...');

  // Lista de tipos de tratamentos comuns para cavalos
  const treatmentTypes = [
    { name: 'Vacinação' },
    { name: 'Vermifugação' },
    { name: 'Casqueamento' },
    { name: 'Ferrageamento' },
    { name: 'Consulta Veterinária' },
    { name: 'Exame de Sangue' },
    { name: 'Radiografia' },
    { name: 'Ultrassonografia' },
    { name: 'Odontologia' },
    { name: 'Fisioterapia' },
    { name: 'Acupuntura' },
    { name: 'Quiropraxia' },
    { name: 'Medicação' },
    { name: 'Cirurgia' },
    { name: 'Suplementação' },
    { name: 'Banho' },
    { name: 'Tosa' },
    { name: 'Limpeza de Baias' },
    { name: 'Outro' }
  ];

  // Verificar se já existem tipos de tratamentos no banco
  const existingTypes = await prisma.treatmentType.findMany();
  console.log(`Encontrados ${existingTypes.length} tipos de tratamentos já cadastrados.`);

  // Filtrar apenas tipos que ainda não existem
  const existingTypeNames = existingTypes.map(type => type.name.toLowerCase());
  const newTypes = treatmentTypes.filter(
    type => !existingTypeNames.includes(type.name.toLowerCase())
  );

  if (newTypes.length === 0) {
    console.log('Todos os tipos de tratamentos já estão cadastrados no banco de dados.');
    return;
  }

  // Inserir novos tipos
  const result = await prisma.treatmentType.createMany({
    data: newTypes,
    skipDuplicates: true,
  });

  console.log(`✅ ${result.count} novos tipos de tratamentos foram adicionados ao banco de dados.`);
}

main()
  .catch((e) => {
    console.error('Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
