var express = require("express");
var router = express.Router();

var medidaController = require("../controllers/medidaController");

// diasAtras = 0 -> últimas 24 horas | 1 -> ontem | 2 -> há 2 dias ... até 7

// Card de ocorrências: temperaturas agrupadas por hora
// Exemplo: /medidas/porHora/1/0
router.get("/porHora/:idSala/:diasAtras", medidaController.buscarPorHora);

// Gráfico de linha: temperaturas agrupadas de 30 em 30 segundos
// Exemplo: /medidas/grafico/1/0
router.get("/grafico/:idSala/:diasAtras", medidaController.buscarGrafico);

module.exports = router;
