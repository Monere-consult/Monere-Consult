var express = require("express");
var router = express.Router();

var medidaController = require("../controllers/medidaController");

// Gráfico de linha: uma média por minuto
// dia: 0 = últimas 24 horas | 1 = ontem | 2 = há 2 dias ... até 7
// Exemplo: /medidas/grafico/1/0
router.get("/grafico/:idSala/:dia", function (req, res) {
    medidaController.buscarGrafico(req, res);
});

// Card "Ocorrências nas últimas 24 h": máxima e mínima de cada hora
// Exemplo: /medidas/porHora/1
router.get("/porHora/:idSala", function (req, res) {
    medidaController.buscarPorHora(req, res);
});

module.exports = router;
