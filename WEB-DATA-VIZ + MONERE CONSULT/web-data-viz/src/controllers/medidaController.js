var medidaModel = require("../models/medidaModel");

function buscarGrafico(req, res) {
    var idSala = Number(req.params.idSala);
    var dia = Number(req.params.dia);

    if (isNaN(idSala)) {
        res.status(400).send("O id da sala precisa ser um número!");
    } else if (isNaN(dia) || dia < 0 || dia > 7) {
        res.status(400).send("O dia precisa ser um número de 0 a 7!");
    } else {

        medidaModel.buscarGrafico(idSala, dia)
            .then(
                function (resultado) {
                    // devolve uma lista (vazia se não tiver medidas no período)
                    res.status(200).json(resultado);
                }
            ).catch(
                function (erro) {
                    console.log(erro);
                    console.log("\nHouve um erro ao buscar o gráfico! Erro: ", erro.sqlMessage);
                    res.status(500).json(erro.sqlMessage);
                }
            );
    }
}

function buscarPorHora(req, res) {
    var idSala = Number(req.params.idSala);

    if (isNaN(idSala)) {
        res.status(400).send("O id da sala precisa ser um número!");
    } else {

        medidaModel.buscarPorHora(idSala)
            .then(
                function (resultado) {
                    res.status(200).json(resultado);
                }
            ).catch(
                function (erro) {
                    console.log(erro);
                    console.log("\nHouve um erro ao buscar as medidas por hora! Erro: ", erro.sqlMessage);
                    res.status(500).json(erro.sqlMessage);
                }
            );
    }
}

module.exports = {
    buscarGrafico,
    buscarPorHora
}
