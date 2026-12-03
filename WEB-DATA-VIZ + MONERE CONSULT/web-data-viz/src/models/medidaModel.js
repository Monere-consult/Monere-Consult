var database = require("../database/config")

// Gráfico de linha de UMA sala: UM PONTO PARA CADA INSERT de temperatura (sem agrupar).
// dia = 0 -> últimas 24 horas | dia = 1 -> ontem (dia inteiro) | dia = 2 -> anteontem ... até 7
// horario sai como '14:05:32' e momento como '2026-12-02 14:05:32'
function buscarGrafico(idSala, dia) {
    var periodo = "data_momento >= NOW() - INTERVAL 24 HOUR";
    if (dia > 0) {
        periodo = `DATE(data_momento) = CURDATE() - INTERVAL ${dia} DAY`;
    }

    var instrucaoSql = `
        SELECT momento, horario, temperatura
        FROM vw_medida_sala
        WHERE idSala = ${idSala}
        AND ${periodo}
        ORDER BY data_momento, idMedida;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Card "Ocorrências nas últimas 24 h": uma linha por HORA com a máxima e a mínima.
// Se numa hora a máxima passou de 26 °C ou a mínima ficou abaixo de 20 °C, a hora saiu da faixa.
function buscarPorHora(idSala) {
    var instrucaoSql = `
        SELECT hora, maxima, minima
        FROM vw_sala_hora_24h
        WHERE idSala = ${idSala}
        ORDER BY hora;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    buscarGrafico,
    buscarPorHora
};
