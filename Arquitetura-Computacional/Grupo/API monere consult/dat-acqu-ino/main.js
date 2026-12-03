
// importa as bibliotecas necessárias
const serialport = require('serialport');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const express = require('express');
const mysql = require('mysql2');

// constantes para configurações
const SERIAL_BAUD_RATE = 9600;
const SERVIDOR_PORTA = 3300;

// habilita ou desabilita a inserção de dados no banco de dados
const HABILITAR_OPERACAO_INSERIR = true;

// função para comunicação serial
const serial = async (
    valoresSensorAnalogico,
    valoresSensorSimulado
) => {

    // conexão com o banco de dados MySQL
    let poolBancoDados = mysql.createPool(
        {
            host: '172.20.10.14',
            user: 'user_insert',
            password: 'Sptech#2026',
            database: 'monere_consult',
            port: 3307
        }
    ).promise();

    // lista as portas seriais disponíveis e procura pelo Arduino
    const portas = await SerialPort.list();
    const portaArduino = portas.find((porta) => porta.vendorId == 2341 && porta.productId == 43);

    if (!portaArduino) {
        throw new Error('O arduino não foi encontrado em nenhuma porta serial');
    }

    // configura a porta serial com o baud rate especificado
    const arduino = new SerialPort(
        {
            path: portaArduino.path,
            baudRate: SERIAL_BAUD_RATE
        }
    );

    // evento quando a porta serial é aberta
    arduino.on('open', () => {
        console.log(`A leitura do arduino foi iniciada na porta ${portaArduino.path} utilizando Baud Rate de ${SERIAL_BAUD_RATE}`);
    });

    // processa os dados recebidos do Arduino
    arduino.pipe(new ReadlineParser({ delimiter: '\r\n' })).on('data', async (data) => {

        console.log(data);

        const valores = data.split(';');

        // temperatura original recebida do Arduino
        const sensorAnalogico = parseFloat(valores[1]);

        // verifica se a temperatura recebida é válida
        if (isNaN(sensorAnalogico)) {
            console.log('Temperatura inválida recebida pelo Arduino');
            return;
        }

        // simulações dos sensores utilizando a temperatura original
        const sensorSimulado02 = parseFloat((sensorAnalogico + 0.75).toFixed(2));
        const sensorSimulado03 = parseFloat((sensorAnalogico - 5).toFixed(2));
        const sensorSimulado04 = parseFloat((sensorAnalogico + 7).toFixed(2));
        const sensorSimulado05 = parseFloat((sensorAnalogico - 6).toFixed(2));
        const sensorSimulado06 = parseFloat((sensorAnalogico + 5.5).toFixed(2));

        // armazena o valor do sensor original no array
        valoresSensorAnalogico.push(sensorAnalogico);

        // armazena os valores simulados e identifica cada sensor
        valoresSensorSimulado.push({
            fk_sensor: 5,
            temperatura: sensorSimulado02
        });

        valoresSensorSimulado.push({
            fk_sensor: 6,
            temperatura: sensorSimulado03
        });

        valoresSensorSimulado.push({
            fk_sensor: 7,
            temperatura: sensorSimulado04
        });

        valoresSensorSimulado.push({
            fk_sensor: 8,
            temperatura: sensorSimulado05
        });

        valoresSensorSimulado.push({
            fk_sensor: 9,
            temperatura: sensorSimulado06
        });

        // insere os dados no banco de dados (se habilitado)
        if (HABILITAR_OPERACAO_INSERIR) {

            try {

                // sensor 1 - temperatura original
                await poolBancoDados.execute(
                    'INSERT INTO medidaSensor (temperatura, fk_sensor) VALUES (?, ?)',
                    [sensorAnalogico, 1]
                );

                // sensor 2 - acréscimo de 0,75 grau
                await poolBancoDados.execute(
                    'INSERT INTO medidaSensor (temperatura, fk_sensor) VALUES (?, ?)',
                    [sensorSimulado02, 5]
                );

                // sensor 3 - temperatura 5 graus abaixo
                await poolBancoDados.execute(
                    'INSERT INTO medidaSensor (temperatura, fk_sensor) VALUES (?, ?)',
                    [sensorSimulado03, 6]
                );

                // sensor 4 - acréscimo de 7 graus
                await poolBancoDados.execute(
                    'INSERT INTO medidaSensor (temperatura, fk_sensor) VALUES (?, ?)',
                    [sensorSimulado04, 7]
                );

                // sensor 5 - temperatura 6 graus abaixo
                await poolBancoDados.execute(
                    'INSERT INTO medidaSensor (temperatura, fk_sensor) VALUES (?, ?)',
                    [sensorSimulado05, 8]
                );

                // sensor 6 - acréscimo de 5,5 graus
                await poolBancoDados.execute(
                    'INSERT INTO medidaSensor (temperatura, fk_sensor) VALUES (?, ?)',
                    [sensorSimulado06, 9]
                );

                console.log('Valores dos seis sensores inseridos com sucesso!');

            } catch (erro) {
                console.error('Erro ao inserir os valores no banco de dados:', erro);
            }
        }

        // exibe as temperaturas no terminal
        console.log('Sensor 1:', sensorAnalogico);
        console.log('Sensor 2:', sensorSimulado02);
        console.log('Sensor 3:', sensorSimulado03);
        console.log('Sensor 4:', sensorSimulado04);
        console.log('Sensor 5:', sensorSimulado05);
        console.log('Sensor 6:', sensorSimulado06);

    });

    // evento para lidar com erros na comunicação serial
    arduino.on('error', (mensagem) => {
        console.error(`Erro no arduino (Mensagem: ${mensagem})`);
    });
}

// função para criar e configurar o servidor web
const servidor = (
    valoresSensorAnalogico,
    valoresSensorSimulado
) => {

    const app = express();

    // configurações de requisição e resposta
    app.use((request, response, next) => {
        response.header('Access-Control-Allow-Origin', '*');
        response.header('Access-Control-Allow-Headers', 'Origin, Content-Type, Accept');
        next();
    });

    // inicia o servidor na porta especificada
    const servidorWeb = app.listen(SERVIDOR_PORTA, () => {
        console.log(`API executada com sucesso na porta ${SERVIDOR_PORTA}`);
    });

    servidorWeb.on('error', (erro) => {
        console.error('Erro ao iniciar o servidor web:', erro);
    });

    // define os endpoints da API para cada tipo de sensor
    app.get('/sensores/analogico', (_, response) => {
        return response.json(valoresSensorAnalogico);
    });

    app.get('/sensores/simulado', (_, response) => {
        return response.json(valoresSensorSimulado);
    });
}

// função principal assíncrona para iniciar a comunicação serial e o servidor web
(async () => {

    // arrays para armazenar os valores dos sensores
    const valoresSensorAnalogico = [];
    const valoresSensorSimulado = [];

    // inicia o servidor web
    servidor(
        valoresSensorAnalogico,
        valoresSensorSimulado
    );

    // inicia a comunicação serial
    try {
        await serial(
            valoresSensorAnalogico,
            valoresSensorSimulado
        );
    } catch (erro) {
        console.error('Erro ao iniciar a comunicação serial:', erro);
    }

})();
