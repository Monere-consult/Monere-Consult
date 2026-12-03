var salaModel = require("../models/salaModel");

function buscarFilial(req, res) {
    var idUsuario = Number(req.params.idUsuario);

    if (isNaN(idUsuario)) {
        res.status(400).send("O id do usuário precisa ser um número!");
    } else {

        salaModel.buscarFilial(idUsuario)
            .then(
                function (resultado) {
                    // lista vazia = usuário sem empresa/filial
                    res.status(200).json(resultado);
                }
            ).catch(
                function (erro) {
                    console.log(erro);
                    console.log("\nHouve um erro ao buscar a filial! Erro: ", erro.sqlMessage);
                    res.status(500).json(erro.sqlMessage);
                }
            );
    }
}

function listar(req, res) {
    var idBioterio = Number(req.params.idBioterio);

    if (isNaN(idBioterio)) {
        res.status(400).send("O id do biotério precisa ser um número!");
    } else {

        salaModel.listar(idBioterio)
            .then(
                function (resultado) {
                    res.status(200).json(resultado);
                }
            ).catch(
                function (erro) {
                    console.log(erro);
                    console.log("\nHouve um erro ao listar as salas! Erro: ", erro.sqlMessage);
                    res.status(500).json(erro.sqlMessage);
                }
            );
    }
}

function buscarAlertasLongos(req, res) {
    var idBioterio = Number(req.params.idBioterio);

    if (isNaN(idBioterio)) {
        res.status(400).send("O id do biotério precisa ser um número!");
    } else {

        salaModel.buscarAlertasLongos(idBioterio)
            .then(
                function (resultado) {
                    // lista vazia = nenhuma sala passou de 30 minutos fora da faixa hoje
                    res.status(200).json(resultado);
                }
            ).catch(
                function (erro) {
                    console.log(erro);
                    console.log("\nHouve um erro ao buscar os alertas longos! Erro: ", erro.sqlMessage);
                    res.status(500).json(erro.sqlMessage);
                }
            );
    }
}

module.exports = {
    buscarFilial,
    listar,
    buscarAlertasLongos
}
