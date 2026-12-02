var database = require("../database/config")

// Gráfico de linha de UMA sala: uma linha por MINUTO (média, máxima e mínima daquele minuto).
// dia = 0 -> últimas 24 horas | dia = 1 -> ontem (dia inteiro) | dia = 2 -> anteontem ... até 7
// minuto sai no formato '2026-12-02 14:05'
function buscarGrafico(idSala, dia) {
    var periodo = "medidaSensor.momento >= NOW() - INTERVAL 24 HOUR";
    if (dia > 0) {
        periodo = `DATE(medidaSensor.momento) = CURDATE() - INTERVAL ${dia} DAY`;
    }

    var instrucaoSql = `
        SELECT DATE_FORMAT(medidaSensor.momento, '%Y-%m-%d %H:%i') AS minuto,
               ROUND(AVG(medidaSensor.temperatura), 1) AS media,
               MAX(medidaSensor.temperatura) AS maxima,
               MIN(medidaSensor.temperatura) AS minima
        FROM medidaSensor
        JOIN salaSensor ON medidaSensor.fk_sensor = salaSensor.id
        WHERE salaSensor.fk_sala = ${idSala}
        AND ${periodo}
        GROUP BY minuto
        ORDER BY minuto;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Card "Ocorrências nas últimas 24 h": uma linha por HORA com a máxima e a mínima.
// Se numa hora a máxima passou de 26 °C ou a mínima ficou abaixo de 20 °C, a hora saiu da faixa.
function buscarPorHora(idSala) {
    var instrucaoSql = `
        SELECT DATE_FORMAT(medidaSensor.momento, '%Y-%m-%d %H') AS hora,
               MAX(medidaSensor.temperatura) AS maxima,
               MIN(medidaSensor.temperatura) AS minima
        FROM medidaSensor
        JOIN salaSensor ON medidaSensor.fk_sensor = salaSensor.id
        WHERE salaSensor.fk_sala = ${idSala}
        AND medidaSensor.momento >= NOW() - INTERVAL 24 HOUR
        GROUP BY hora
        ORDER BY hora;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    buscarGrafico,
    buscarPorHora
};
