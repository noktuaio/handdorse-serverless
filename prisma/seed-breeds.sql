-- Script para inserir raças de cavalos no banco de dados
-- Execute este script diretamente no seu banco de dados PostgreSQL

-- Inserir raças de cavalos (evitando duplicatas)
INSERT INTO breeds (id, name)
SELECT 
    gen_random_uuid(), -- Gera um UUID aleatório para o id
    breed_name
FROM (
    VALUES
        ('Quarto de Milha'),
        ('Puro Sangue Inglês'),
        ('Árabe'),
        ('Mangalarga Marchador'),
        ('Mangalarga Paulista'),
        ('Campolina'),
        ('Crioulo'),
        ('Appaloosa'),
        ('Paint Horse'),
        ('Andaluz'),
        ('Lusitano'),
        ('Friesian'),
        ('Pônei'),
        ('Bretão'),
        ('Percheron'),
        ('Clydesdale'),
        ('Shire'),
        ('Haflinger'),
        ('Akhal-Teke'),
        ('Morgan'),
        ('Sela Francesa'),
        ('Hanoveriano'),
        ('Holsteiner'),
        ('Oldenburg'),
        ('Westfalen'),
        ('Trakehner'),
        ('Puro Sangue Lusitano'),
        ('Pônei Shetland'),
        ('Pônei Welsh'),
        ('Mustang'),
        ('Lipizzano'),
        ('Pantaneiro'),
        ('Nordestino'),
        ('Marajoara'),
        ('Lavradeiro'),
        ('Campeiro'),
        ('Brasileiro de Hipismo'),
        ('Pêga'),
        ('Pampa'),
        ('Outro')
    ) AS t(breed_name)
WHERE NOT EXISTS (
    SELECT 1 FROM breeds WHERE LOWER(name) = LOWER(t.breed_name)
);

-- Inserir tipos de tratamentos (evitando duplicatas)
INSERT INTO treatment_types (id, name)
SELECT 
    gen_random_uuid(),
    treatment_name
FROM (
    VALUES
        ('Vacinação'),
        ('Vermifugação'),
        ('Casqueamento'),
        ('Ferrageamento'),
        ('Consulta Veterinária'),
        ('Exame de Sangue'),
        ('Radiografia'),
        ('Ultrassonografia'),
        ('Odontologia'),
        ('Fisioterapia'),
        ('Acupuntura'),
        ('Quiropraxia'),
        ('Medicação'),
        ('Cirurgia'),
        ('Suplementação'),
        ('Banho'),
        ('Tosa'),
        ('Limpeza de Baias'),
        ('Outro')
    ) AS t(treatment_name)
WHERE NOT EXISTS (
    SELECT 1 FROM treatment_types WHERE LOWER(name) = LOWER(t.treatment_name)
);

-- Inserir tipos de reprodução (evitando duplicatas)
INSERT INTO reproduction_types (id, name)
SELECT 
    gen_random_uuid(),
    reproduction_name
FROM (
    VALUES
        ('Monta Natural'),
        ('Inseminação Artificial'),
        ('Transferência de Embrião'),
        ('Diagnóstico de Gestação'),
        ('Parto'),
        ('Exame Ginecológico'),
        ('Exame Andrológico'),
        ('Coleta de Sêmen'),
        ('Congelamento de Sêmen'),
        ('Desmame'),
        ('Outro')
    ) AS t(reproduction_name)
WHERE NOT EXISTS (
    SELECT 1 FROM reproduction_types WHERE LOWER(name) = LOWER(t.reproduction_name)
);
