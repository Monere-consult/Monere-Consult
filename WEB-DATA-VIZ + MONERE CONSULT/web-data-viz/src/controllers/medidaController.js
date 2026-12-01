var medidaModel = require("../models/medidaModel");

// As duas rotas recebem os mesmos parâmetros (/:idSala/:diasAtras)
// e só mudam a função do model que é chamada.
function responder(req, res, funcaoDoModel) {
    var idSala = req.params.idSala;
    var diasAtras = Number(req.params.diasAtras);

    if (idSala == undefined) {
        res.status(400).send("O id da sala está undefined!");
    } else if (isNaN(diasAtras) || diasAtras < 0 || diasAtras > 7) {
        res.status(400).send("diasAtras precisa ser um número de 0 a 7!");
    } else {
        funcaoDoModel(idSala, diasAtras)
            .then(function (resultado) {
                // devolve uma lista (vazia se não houver medidas no período)
                res.status(200).json(resultado);
            })
            .catch(function (erro) {
                console.log("\nHouve um erro ao buscar as medidas! Erro: ", erro.sqlMessage);
                res.status(500).json(erro.sqlMessage);
            });
    }
}

// Card "Ocorrências nas últimas 24 h" (por hora)
function buscarPorHora(req, res) {
    responder(req, res, medidaModel.buscarPorHora);
}

// Gráfico de linha (de 30 em 30 segundos)
function buscarGrafico(req, res) {
    responder(req, res, medidaModel.buscarGrafico);
}

module.exports = {
    buscarPorHora,
    buscarGrafico
}
