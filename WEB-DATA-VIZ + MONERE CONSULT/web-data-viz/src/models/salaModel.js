var database = require("../database/config")

// Empresa e filial do usuário.
// O usuário só tem empresa no banco, então a filial é o PRIMEIRO biotério dessa empresa.
function buscarFilial(idUsuario) {
    var instrucaoSql = `
        SELECT empresa.razao_social AS empresa,
               bioterio.id AS idBioterio,
               bioterio.nome AS filial
        FROM usuario
        JOIN empresa ON usuario.fk_empresa = empresa.id
        JOIN bioterio ON bioterio.fk_empresa = empresa.id
        WHERE usuario.id = ${idUsuario}
        ORDER BY bioterio.id
        LIMIT 1;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Salas da filial. Para cada sala vem:
//   temperatura         -> última temperatura medida
//   hora_ultima_leitura -> horário da última medida (ex.: 14:05)
//   minutos_sem_leitura -> minutos desde a última medida (mais de 5 = sensor sem comunicação)
//   hora_ultima_na_faixa / minutos_fora_faixa -> última vez entre 20 °C e 26 °C
//                          (serve para mostrar "há quanto tempo a sala está fora da faixa")
function listar(idBioterio) {
    var instrucaoSql = `
        SELECT sala.id,
               sala.nome,

               (SELECT temperatura FROM medidaSensor
                 WHERE fk_sensor = salaSensor.id
                 ORDER BY id DESC LIMIT 1) AS temperatura,

               (SELECT DATE_FORMAT(MAX(momento), '%H:%i') FROM medidaSensor
                 WHERE fk_sensor = salaSensor.id) AS hora_ultima_leitura,

               (SELECT TIMESTAMPDIFF(MINUTE, MAX(momento), NOW()) FROM medidaSensor
                 WHERE fk_sensor = salaSensor.id) AS minutos_sem_leitura,

               (SELECT DATE_FORMAT(MAX(momento), '%H:%i') FROM medidaSensor
                 WHERE fk_sensor = salaSensor.id
                 AND temperatura BETWEEN 20 AND 26) AS hora_ultima_na_faixa,

               (SELECT TIMESTAMPDIFF(MINUTE, MAX(momento), NOW()) FROM medidaSensor
                 WHERE fk_sensor = salaSensor.id
                 AND temperatura BETWEEN 20 AND 26) AS minutos_fora_faixa

        FROM sala
        LEFT JOIN salaSensor ON salaSensor.fk_sala = sala.id
        WHERE sala.fk_bioterio = ${idBioterio}
        ORDER BY sala.id;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    buscarFilial,
    listar
};
