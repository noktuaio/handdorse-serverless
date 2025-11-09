import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed da tabela de tipos de reprodução...');

  // Lista de tipos de reprodução comuns para cavalos
  const reproductionTypes = [
    { name: 'Monta Natural' },
    { name: 'Inseminação Artificial' },
    { name: 'Transferência de Embrião' },
    { name: 'Diagnóstico de Gestação' },
    { name: 'Parto' },
    { name: 'Exame Ginecológico' },
    { name: 'Exame Andrológico' },
    { name: 'Coleta de Sêmen' },
    { name: 'Congelamento de Sêmen' },
    { name: 'Desmame' },
    { name: 'Outro' }
  ];

  // Verificar se já existem tipos de reprodução no banco
  const existingTypes = await prisma.reproductionType.findMany();
  console.log(`Encontrados ${existingTypes.length} tipos de reprodução já cadastrados.`);

  // Filtrar apenas tipos que ainda não existem
  const existingTypeNames = existingTypes.map(type => type.name.toLowerCase());
  const newTypes = reproductionTypes.filter(
    type => !existingTypeNames.includes(type.name.toLowerCase())
  );

  if (newTypes.length === 0) {
    console.log('Todos os tipos de reprodução já estão cadastrados no banco de dados.');
    return;
  }

  // Inserir novos tipos
  const result = await prisma.reproductionType.createMany({
    data: newTypes,
    skipDuplicates: true,
  });

  console.log(`✅ ${result.count} novos tipos de reprodução foram adicionados ao banco de dados.`);
}

main()
  .catch((e) => {
    console.error('Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
