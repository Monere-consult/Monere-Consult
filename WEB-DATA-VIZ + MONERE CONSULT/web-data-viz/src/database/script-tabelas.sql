-- =====================================================================
-- MONERE CONSULT - SCRIPT COMPLETO DO BANCO DE DADOS
--
-- 1. Tabelas
-- 2. Inserts (dados iniciais + salas de teste da filial Paulista)
-- 3. Medidas (vazia: vem do Arduino, sem dados simulados)
-- 4. Selects usados pela dashboard nova (rotas /salas e /medidas)
-- 5. Selects da dashboard antiga (sprint anterior)
--
-- ATENÇÃO: a linha DROP DATABASE apaga o banco inteiro e cria de novo do zero.
-- Use só no banco de desenvolvimento/teste.
-- =====================================================================

DROP DATABASE IF EXISTS monere_consult;
CREATE DATABASE monere_consult;
USE monere_consult;

-- =====================================================================
-- 1. TABELAS
-- =====================================================================

CREATE TABLE empresa (
id INT PRIMARY KEY AUTO_INCREMENT,
razao_social VARCHAR(45) NOT NULL UNIQUE,
cnpj CHAR(14) NOT NULL UNIQUE
);

CREATE TABLE usuario (
id INT PRIMARY KEY AUTO_INCREMENT,
nome VARCHAR(100) NOT NULL,
email VARCHAR(100) NOT NULL UNIQUE,
senha VARCHAR(45) NOT NULL,
tipo_usuario VARCHAR(20) CONSTRAINT chTipo_usuario CHECK (tipo_usuario IN ('admin', 'funcionario', 'gerente')),
fk_empresa INT,
fk_gerente INT,
CONSTRAINT fk_empresa
FOREIGN KEY (fk_empresa)
REFERENCES empresa(id),
CONSTRAINT fk_gerente
FOREIGN KEY (fk_gerente)
REFERENCES usuario(id)
);


CREATE TABLE bioterio (
id INT PRIMARY KEY AUTO_INCREMENT,
nome VARCHAR(100) NOT NULL,
cep CHAR(8) NOT NULL,
logradouro VARCHAR(70) NOT NULL,
numero INT NOT NULL,
complemento VARCHAR(45),
fk_empresa INT NOT NULL,
CONSTRAINT fk_empresaBioterio
FOREIGN KEY (fk_empresa)
REFERENCES empresa(id)
);

CREATE TABLE sala (
id INT PRIMARY KEY AUTO_INCREMENT,
nome VARCHAR(45) NOT NULL,
andar INT NOT NULL, 
status_ VARCHAR(20) NOT NULL CONSTRAINT chStatus CHECK (status_ IN ('ativo', 'inativo', 'manutenção')),
fk_bioterio INT NOT NULL,
CONSTRAINT fk_bioterio
FOREIGN KEY (fk_bioterio)
REFERENCES bioterio(id)
);

CREATE TABLE salaSensor(
id INT PRIMARY KEY AUTO_INCREMENT,
status_ VARCHAR(20) NOT NULL CONSTRAINT chEstadoSensor CHECK (status_ IN ('ativo', 'inativo', 'manutenção')),
fk_sala INT NOT NULL,
FOREIGN KEY (fk_sala) 
REFERENCES sala(id)
);

CREATE TABLE medidaSensor (
id INT PRIMARY KEY AUTO_INCREMENT,
temperatura DECIMAL(10,2),
momento DATETIME DEFAULT CURRENT_TIMESTAMP,
fk_sensor INT,
CONSTRAINT fk_sensor
FOREIGN KEY (fk_sensor)
REFERENCES salaSensor(id)
);

-- =====================================================================
-- 2. INSERTS
-- =====================================================================

-- empresa
INSERT INTO empresa VALUES
(DEFAULT, 'SpTech Research', 12345678901234), 
(DEFAULT, 'Instituto Butantan', 43210987654321);



-- usuario
INSERT INTO usuario VALUES
(DEFAULT, 'Brandão', 'brandao.corporativo@gmail.com', '@Rotina123', 'gerente', 1, NULL),
(DEFAULT, 'Júlia', 'julia.corporativo@gmail.com', '@RotasControlesModulo123', 'gerente', 1, NULL),
(DEFAULT, 'Marcos Antônio', 'marcos.corporativo@gmail.com', '@Escopo123', 'funcionario', 2, 1),
(DEFAULT, 'Levi Greb', 'levi.administrador@gmail.com', '@Katana0', 'admin', NULL, NULL);

-- bioterio 
INSERT INTO bioterio (nome, cep, logradouro, numero, complemento, fk_empresa) VALUES
('Paulista',  '12345678', 'Rua Haddock Lobo', 595, 'Centro', 1),
('Morumbi',  '78654321', 'Rua Agrimensor Sugaya', 930, 'Leste', 1),
('Norte',    '23458690', 'Avenida Elisio Teixeira Leite', 5097, 'Norte', 2),
('Leste II', '15273890', 'Rua Carlos Bigatti', 44, 'Leste', 2);

-- sala
INSERT INTO sala VALUES
(DEFAULT, 'Sala 1', 1, 'ativo', 1),
(DEFAULT, 'Sala 2', 2, 'ativo', 2),
(DEFAULT, 'Sala 3', 3, 'manutenção', 3),
(DEFAULT, 'Sala 4', 4, 'inativo', 4),
-- salas da filial Paulista (bioterio 1) mostradas na dashboard
(DEFAULT, 'Sala 2', 1, 'ativo', 1),
(DEFAULT, 'Sala 3', 1, 'ativo', 1),
(DEFAULT, 'Sala 4', 2, 'ativo', 1),
(DEFAULT, 'Sala 5', 2, 'ativo', 1),
(DEFAULT, 'Sala 6', 3, 'ativo', 1);

-- salaSensor
INSERT INTO salaSensor VALUES
(DEFAULT, 'ativo', 1),
(DEFAULT, 'ativo', 2),
(DEFAULT, 'manutenção', 3),
(DEFAULT, 'inativo', 4),
-- sensores das salas da filial Paulista (salas 5, 6, 7, 8 e 9)
(DEFAULT, 'ativo', 5),
(DEFAULT, 'ativo', 6),
(DEFAULT, 'ativo', 7),
(DEFAULT, 'ativo', 8),
(DEFAULT, 'ativo', 9);


-- =====================================================================
-- 3. MEDIDAS
-- A tabela medidaSensor começa vazia: quem grava é o main.js do Arduino
-- (dat-acqu-ino), com um INSERT (temperatura, fk_sensor) por sensor.
-- O main.js grava nos sensores 1, 5, 6, 7, 8 e 9 = salas 1 a 6 da filial Paulista.
-- O dashboard só mostra a sala depois da primeira medida dela.
-- =====================================================================


-- =====================================================================
-- 4. SELECTS DA DASHBOARD NOVA (versão simples, para consultar no Workbench)
-- Exemplos com: usuário 1, biotério 1 (filial Paulista) e sala 1.
-- =====================================================================

-- Empresa e filial do usuário logado
SELECT empresa.razao_social, bioterio.nome AS filial
FROM usuario
JOIN empresa ON usuario.fk_empresa = empresa.id
JOIN bioterio ON bioterio.fk_empresa = empresa.id
WHERE usuario.id = 1;

-- Salas da filial
SELECT id, nome
FROM sala
WHERE fk_bioterio = 1;

-- Última temperatura de uma sala
SELECT medidaSensor.temperatura, medidaSensor.momento
FROM medidaSensor
JOIN salaSensor ON medidaSensor.fk_sensor = salaSensor.id
WHERE salaSensor.fk_sala = 1
ORDER BY medidaSensor.momento DESC
LIMIT 1;

-- KPI Salas fora da faixa: medidas acima de 26 °C ou abaixo de 20 °C nos últimos 5 minutos
SELECT sala.nome, medidaSensor.temperatura, medidaSensor.momento
FROM medidaSensor
JOIN salaSensor ON medidaSensor.fk_sensor = salaSensor.id
JOIN sala ON salaSensor.fk_sala = sala.id
WHERE sala.fk_bioterio = 1
AND medidaSensor.momento >= NOW() - INTERVAL 5 MINUTE
AND (medidaSensor.temperatura > 26 OR medidaSensor.temperatura < 20);

-- KPI Salas perto do limite: medidas entre 25,5 e 26 °C ou entre 20 e 20,5 °C nos últimos 5 minutos
SELECT sala.nome, medidaSensor.temperatura, medidaSensor.momento
FROM medidaSensor
JOIN salaSensor ON medidaSensor.fk_sensor = salaSensor.id
JOIN sala ON salaSensor.fk_sala = sala.id
WHERE sala.fk_bioterio = 1
AND medidaSensor.momento >= NOW() - INTERVAL 5 MINUTE
AND (medidaSensor.temperatura BETWEEN 25.5 AND 26 OR medidaSensor.temperatura BETWEEN 20 AND 20.5);

-- KPI Sensores sem comunicação: sensores que NÃO mandaram medida nos últimos 5 minutos
SELECT sala.nome
FROM sala
JOIN salaSensor ON salaSensor.fk_sala = sala.id
WHERE sala.fk_bioterio = 1
AND salaSensor.id NOT IN (SELECT fk_sensor FROM medidaSensor WHERE momento >= NOW() - INTERVAL 5 MINUTE);

-- KPI Alerta ativo há: última vez que a sala esteve dentro da faixa (20 °C a 26 °C)
SELECT medidaSensor.momento
FROM medidaSensor
JOIN salaSensor ON medidaSensor.fk_sensor = salaSensor.id
WHERE salaSensor.fk_sala = 1
AND medidaSensor.temperatura BETWEEN 20 AND 26
ORDER BY medidaSensor.momento DESC
LIMIT 1;

-- Gráfico de linha: temperaturas das últimas 24 horas
SELECT medidaSensor.momento, medidaSensor.temperatura
FROM medidaSensor
JOIN salaSensor ON medidaSensor.fk_sensor = salaSensor.id
WHERE salaSensor.fk_sala = 1
AND medidaSensor.momento >= NOW() - INTERVAL 24 HOUR
ORDER BY medidaSensor.momento;

-- Gráfico de linha: temperaturas de um dia anterior (ontem; para 2 dias atrás troque o 1 por 2, até 7)
SELECT medidaSensor.momento, medidaSensor.temperatura
FROM medidaSensor
JOIN salaSensor ON medidaSensor.fk_sensor = salaSensor.id
WHERE salaSensor.fk_sala = 1
AND DATE(medidaSensor.momento) = CURDATE() - INTERVAL 1 DAY
ORDER BY medidaSensor.momento;


-- =====================================================================
-- 5. SELECTS DA DASHBOARD ANTIGA (sprint anterior)
-- A dashboard nova NÃO usa estes selects.
-- =====================================================================

-- Gráfico de barras: temperatura mais recente de cada sala
-- (a medida mais recente é a de maior id de cada sensor)
SELECT sala.nome, medidaSensor.temperatura
FROM sala
JOIN salaSensor ON salaSensor.fk_sala = sala.id
JOIN medidaSensor ON medidaSensor.id = (SELECT MAX(id) FROM medidaSensor WHERE fk_sensor = salaSensor.id)
WHERE sala.fk_bioterio = 1;

-- KPI Fora de faixa (parte "1" do 1/5): salas com a última medida fora de 20-26
SELECT COUNT(DISTINCT sa.id) AS salas_fora_da_faixa
FROM medidaSensor m
INNER JOIN salaSensor ss ON m.fk_sensor = ss.id
INNER JOIN sala sa ON ss.fk_sala = sa.id
WHERE sa.fk_bioterio = 1
AND m.momento >= NOW() - INTERVAL 5 MINUTE -- Essa linha filtra as medidas pelo horário, e mantém só os dos últimos 5 minutos
AND (m.temperatura > 26 OR m.temperatura < 20);

-- Total de salas (parte "5" do 1/5)
SELECT COUNT(*) AS total_salas
FROM sala
WHERE fk_bioterio = 1;

-- KPI Sensores online (parte "5" do 5/5): sensores que enviaram medida nos últimos 5 minutos
SELECT COUNT(DISTINCT m.fk_sensor) AS sensores_online
FROM medidaSensor m
INNER JOIN salaSensor ss ON m.fk_sensor = ss.id
INNER JOIN sala sa ON ss.fk_sala = sa.id
WHERE sa.fk_bioterio = 1
AND m.momento >= NOW() - INTERVAL 5 MINUTE; -- Essa linha filtra as medidas pelo horário, e mantém só os dos últimos 5 minutos

-- KPI Pico de excursão: maior temperatura das últimas 24h e quanto passou do limite (26)
SELECT MAX(m.temperatura) AS pico,
       MAX(m.temperatura) - 26 AS acima_do_limite -- aqui é contando quantos ºC que passou
FROM medidaSensor m
INNER JOIN salaSensor ss ON m.fk_sensor = ss.id
INNER JOIN sala sa ON ss.fk_sala = sa.id
WHERE sa.fk_bioterio = 1
  AND m.momento >= NOW() - INTERVAL 24 HOUR; -- Essa linha filtra as medidas pelo horário, e mantém só as das últimas 24 horas
  
-- =====================================================
-- DASHBOARD "TEMPO REAL" (sala)
-- =====================================================
 
-- KPIs Temperatura atual e Última atualização
SELECT m.temperatura AS temperatura_atual,
       m.momento,
       TIMESTAMPDIFF(MINUTE, m.momento, NOW()) AS minutos_atras
FROM medidaSensor m
JOIN salaSensor ss ON m.fk_sensor = ss.id
WHERE ss.fk_sala = 1
ORDER BY m.momento DESC
LIMIT 1;

-- KPI Status: no JavaScript
-- se temperatura_atual > 26 ou < 20 -> "Fora da faixa", senão -> "Normal"
-- isso só na proxima sprint, creio eu

-- Gráfico de linha: últimos 30 minutos
SELECT DATE_FORMAT(m.momento, '%H:%i') AS hora, m.temperatura
FROM medidaSensor m
JOIN salaSensor ss ON m.fk_sensor = ss.id
WHERE ss.fk_sala = 1
AND m.momento >= NOW() - INTERVAL 30 MINUTE -- Essa linha filtra as medidas pelo horário, e mantém só as dos últimos 30 minutos
ORDER BY m.momento;


-- =====================================================================
-- 6. VIEWS DA DASHBOARD
-- Os models (src/models) leem destas views. Elas são criadas DEPOIS das
-- tabelas e somem se o banco for recriado (DROP DATABASE), por isso ficam
-- aqui no final do script. Faixa ideal 20 a 26 °C; alerta acima de 30 min.
-- Rode na ordem: algumas views dependem das que vêm antes.
-- =====================================================================

CREATE VIEW vw_usuario_filial AS
SELECT usuario.id AS idUsuario,
       empresa.razao_social AS empresa,
       bioterio.id AS idBioterio,
       bioterio.nome AS filial
FROM usuario
JOIN empresa ON usuario.fk_empresa = empresa.id
JOIN bioterio ON bioterio.fk_empresa = empresa.id;

CREATE VIEW vw_sensor_ultima_temperatura AS
SELECT medida.fk_sensor,
       medida.temperatura
FROM medidaSensor AS medida
WHERE medida.id = (SELECT MAX(ultima.id)
                   FROM medidaSensor AS ultima
                   WHERE ultima.fk_sensor = medida.fk_sensor);

CREATE VIEW vw_sensor_ultimo_momento AS
SELECT fk_sensor,
       MAX(momento) AS momento
FROM medidaSensor
GROUP BY fk_sensor;

CREATE VIEW vw_sensor_ultimo_momento_na_faixa AS
SELECT fk_sensor,
       MAX(momento) AS momento
FROM medidaSensor
WHERE temperatura BETWEEN 20 AND 26
GROUP BY fk_sensor;

CREATE VIEW vw_sensor_primeiro_momento AS
SELECT fk_sensor,
       MIN(momento) AS momento
FROM medidaSensor
GROUP BY fk_sensor;

CREATE VIEW vw_sala_status AS
SELECT sala.fk_bioterio AS idBioterio,
       sala.id,
       sala.nome,
       temperatura.temperatura,
       DATE_FORMAT(ultimo.momento, '%H:%i') AS hora_ultima_leitura,
       TIMESTAMPDIFF(MINUTE, ultimo.momento, NOW()) AS minutos_sem_leitura,
       DATE_FORMAT(na_faixa.momento, '%H:%i') AS hora_ultima_na_faixa,
       TIMESTAMPDIFF(MINUTE, COALESCE(na_faixa.momento, primeiro.momento), NOW()) AS minutos_fora_faixa
FROM sala
JOIN salaSensor ON salaSensor.fk_sala = sala.id
JOIN vw_sensor_ultima_temperatura AS temperatura ON temperatura.fk_sensor = salaSensor.id
JOIN vw_sensor_ultimo_momento AS ultimo ON ultimo.fk_sensor = salaSensor.id
JOIN vw_sensor_primeiro_momento AS primeiro ON primeiro.fk_sensor = salaSensor.id
LEFT JOIN vw_sensor_ultimo_momento_na_faixa AS na_faixa ON na_faixa.fk_sensor = salaSensor.id;

CREATE VIEW vw_leitura_fora_faixa_hoje AS
SELECT sala.fk_bioterio AS idBioterio,
       sala.id,
       sala.nome,
       fora.temperatura,
       TIMESTAMPDIFF(SECOND,
           COALESCE(
               (SELECT MAX(anterior.momento) FROM medidaSensor AS anterior
                 WHERE anterior.fk_sensor = salaSensor.id
                 AND anterior.momento >= CURDATE()
                 AND anterior.momento < fora.momento
                 AND anterior.temperatura BETWEEN 20 AND 26),
               (SELECT MIN(primeira.momento) FROM medidaSensor AS primeira
                 WHERE primeira.fk_sensor = salaSensor.id
                 AND primeira.momento >= CURDATE())
           ),
           COALESCE(
               (SELECT MIN(depois.momento) FROM medidaSensor AS depois
                 WHERE depois.fk_sensor = salaSensor.id
                 AND depois.momento > fora.momento
                 AND depois.temperatura BETWEEN 20 AND 26),
               NOW())
       ) AS alerta_segundos
FROM sala
JOIN salaSensor ON salaSensor.fk_sala = sala.id
JOIN medidaSensor AS fora ON fora.fk_sensor = salaSensor.id
WHERE fora.momento >= CURDATE()
AND (fora.temperatura < 20 OR fora.temperatura > 26);

CREATE VIEW vw_alerta_longo_hoje AS
SELECT idBioterio,
       id,
       nome,
       MAX(alerta_segundos) AS maior_alerta_segundos,
       MAX(CASE WHEN temperatura > 26 THEN temperatura END) AS maior_temperatura_fora,
       MIN(CASE WHEN temperatura < 20 THEN temperatura END) AS menor_temperatura_fora
FROM vw_leitura_fora_faixa_hoje
GROUP BY idBioterio, id, nome
HAVING MAX(alerta_segundos) > 1800;

CREATE VIEW vw_medida_sala AS
SELECT salaSensor.fk_sala AS idSala,
       medidaSensor.id AS idMedida,
       medidaSensor.momento AS data_momento,
       DATE_FORMAT(medidaSensor.momento, '%Y-%m-%d %H:%i:%s') AS momento,
       DATE_FORMAT(medidaSensor.momento, '%H:%i:%s') AS horario,
       medidaSensor.temperatura
FROM medidaSensor
JOIN salaSensor ON medidaSensor.fk_sensor = salaSensor.id;

CREATE VIEW vw_sala_hora_24h AS
SELECT salaSensor.fk_sala AS idSala,
       DATE_FORMAT(medidaSensor.momento, '%Y-%m-%d %H') AS hora,
       MAX(medidaSensor.temperatura) AS maxima,
       MIN(medidaSensor.temperatura) AS minima
FROM medidaSensor
JOIN salaSensor ON medidaSensor.fk_sensor = salaSensor.id
WHERE medidaSensor.momento >= NOW() - INTERVAL 24 HOUR
GROUP BY salaSensor.fk_sala, DATE_FORMAT(medidaSensor.momento, '%Y-%m-%d %H');


-- =====================================================================
-- 7. PERMISSÃO (só se o node der erro "SELECT command denied")
-- O .env usa o usuário user_insert. Se ele não tiver leitura no banco,
-- rode como root (troque 'localhost' por '%' se o seu usuário for assim):
-- =====================================================================
-- GRANT SELECT ON monere_consult.* TO 'user_insert'@'localhost';
-- FLUSH PRIVILEGES;
