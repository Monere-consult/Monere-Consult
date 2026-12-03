var express = require("express");
var router = express.Router();

var salaController = require("../controllers/salaController");

// Empresa e filial (biotério) do usuário que fez login
// Exemplo: /salas/filial/1
router.get("/filial/:idUsuario", function (req, res) {
    salaController.buscarFilial(req, res);
});

// Salas da filial, cada uma com a última temperatura
// Exemplo: /salas/listar/1
router.get("/listar/:idBioterio", function (req, res) {
    salaController.listar(req, res);
});

// Salas que ficaram mais de 30 minutos fora da faixa hoje (KPI da Visão geral)
// Exemplo: /salas/alertas/1
router.get("/alertas/:idBioterio", function (req, res) {
    salaController.buscarAlertasLongos(req, res);
});

module.exports = router;
