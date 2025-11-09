import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import path from 'path';

async function main() {
  console.log('🌱 Iniciando processo de seed completo do banco de dados...');
  
  try {
    // Executar seed de raças
    console.log('\n📋 Executando seed de raças de cavalos...');
    execSync('tsx prisma/seed.ts', { stdio: 'inherit' });
    
    // Executar seed de tipos de tratamentos
    console.log('\n📋 Executando seed de tipos de tratamentos...');
    execSync('tsx prisma/seed-treatment-types.ts', { stdio: 'inherit' });
    
    // Executar seed de tipos de reprodução
    console.log('\n📋 Executando seed de tipos de reprodução...');
    execSync('tsx prisma/seed-reproduction-types.ts', { stdio: 'inherit' });
    
    console.log('\n✅ Processo de seed completo finalizado com sucesso!');
  } catch (error) {
    console.error('\n❌ Erro durante o processo de seed:', error);
    process.exit(1);
  }
}

main()
  .catch((e) => {
    console.error('Erro ao executar seed completo:', e);
    process.exit(1);
  });
