var mysql = require("mysql2");
var database = require("../database/config")

// Filtro de período usado pelos dois selects:
// 0 = últimas 24 horas | 1 = ontem (o dia inteiro) | 2 = anteontem ... até 7
function filtroDoPeriodo(diasAtras) {
    if (diasAtras == 0) {
        return "m.momento >= NOW() - INTERVAL 24 HOUR";
    }
    return "DATE(m.momento) = CURDATE() - INTERVAL " + mysql.escape(diasAtras) + " DAY";
}

// Temperaturas de UMA sala, agrupadas por HORA.
// Usado pelo card "Ocorrências nas últimas 24 h" (regra de negócio: conta por hora).
// dia_hora sai no formato '2026-11-27 14'
function buscarPorHora(idSala, diasAtras) {
    var instrucaoSql = `
        SELECT DATE_FORMAT(m.momento, '%Y-%m-%d %H') AS dia_hora,
               ROUND(AVG(m.temperatura), 1) AS media,
               MAX(m.temperatura) AS maxima,
               MIN(m.temperatura) AS minima
        FROM medidaSensor m
        INNER JOIN salaSensor ss ON m.fk_sensor = ss.id
        WHERE ss.fk_sala = ${mysql.escape(idSala)}
        AND ${filtroDoPeriodo(diasAtras)}
        GROUP BY dia_hora
        ORDER BY dia_hora;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

// Temperaturas de UMA sala, agrupadas de 30 em 30 SEGUNDOS.
// Usado só pelo gráfico de linha (é apenas visualização).
// FLOOR(UNIX_TIMESTAMP / 30) * 30 "arredonda para baixo" o horário em blocos de 30 segundos.
// dia_hora sai no formato '2026-11-27 14:06:30'
function buscarGrafico(idSala, diasAtras) {
    var instrucaoSql = `
        SELECT DATE_FORMAT(FROM_UNIXTIME(FLOOR(UNIX_TIMESTAMP(m.momento) / 30) * 30), '%Y-%m-%d %H:%i:%s') AS dia_hora,
               ROUND(AVG(m.temperatura), 1) AS media,
               MAX(m.temperatura) AS maxima,
               MIN(m.temperatura) AS minima
        FROM medidaSensor m
        INNER JOIN salaSensor ss ON m.fk_sensor = ss.id
        WHERE ss.fk_sala = ${mysql.escape(idSala)}
        AND ${filtroDoPeriodo(diasAtras)}
        GROUP BY dia_hora
        ORDER BY dia_hora;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql);
}

module.exports = {
    buscarPorHora,
    buscarGrafico
};
