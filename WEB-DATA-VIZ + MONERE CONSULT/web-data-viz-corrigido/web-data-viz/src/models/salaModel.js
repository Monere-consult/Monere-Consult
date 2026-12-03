var database = require("../database/config")

// Este model lê das VIEWS do banco (script em sql/views.sql). Rode o script antes de subir o projeto.

// Empresa e filial do usuário.
// O usuário só tem empresa no banco, então a filial é o PRIMEIRO biotério dessa empresa.
function buscarFilial(idUsuario) {
    var instrucaoSql = `
        SELECT empresa, idBioterio, filial
        FROM vw_usuario_filial
        WHERE idUsuario = ${idUsuario}
        ORDER BY idBioterio
        LIMIT 1;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Salas da filial que já enviaram pelo menos uma medida. Para cada sala vem:
//   temperatura         -> última temperatura medida
//   hora_ultima_leitura -> horário da última medida (ex.: 14:05)
//   minutos_sem_leitura -> minutos desde a última medida (mais de 5 = sensor sem comunicação)
//   hora_ultima_na_faixa / minutos_fora_faixa -> última vez entre 20 °C e 26 °C
//                          (serve para mostrar "há quanto tempo a sala está fora da faixa")
function listar(idBioterio) {
    var instrucaoSql = `
        SELECT id, nome, temperatura, hora_ultima_leitura, minutos_sem_leitura,
               hora_ultima_na_faixa, minutos_fora_faixa
        FROM vw_sala_status
        WHERE idBioterio = ${idBioterio}
        ORDER BY id;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// KPI "Alertas acima de 30 min" da Visão geral.
// Durante o dia uma sala pode ter vários alertas (vezes em que saiu de 20 a 26 °C).
// Para cada leitura fora da faixa de HOJE, calcula há quanto tempo a sala está fora
// (desde a última leitura dentro da faixa, que é o "Alerta ativo há" da sala).
// O MAX dá o alerta mais longo de cada sala, e o HAVING deixa só as salas acima de 30 minutos.
// Salas que ficaram mais de 30 min FORA da faixa (20 a 26 °C) hoje, sem nenhuma leitura normal no meio.
// Para cada leitura fora da faixa: começo = última leitura normal antes dela (ou a 1ª do dia),
// fim = próxima leitura normal depois dela (ou AGORA, se o alerta ainda está ativo).
// Pega o MAIOR período de cada sala e a maior / menor temperatura registrada fora da faixa.
function buscarAlertasLongos(idBioterio) {
    var instrucaoSql = `
        SELECT id, nome, maior_alerta_segundos, maior_temperatura_fora, menor_temperatura_fora
        FROM vw_alerta_longo_hoje
        WHERE idBioterio = ${idBioterio}
        ORDER BY maior_alerta_segundos DESC;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    buscarFilial,
    listar,
    buscarAlertasLongos
};
