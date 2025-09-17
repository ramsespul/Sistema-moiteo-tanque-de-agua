// backend/arduino/arduino-listener.js
require('dotenv').config();

const WebSocket = require('ws');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const mysql = require('mysql2');
const http = require('http');
const url = require('url');

// 📌 Conexión a la BD
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Create WebSocket server on port 8000
const wss = new WebSocket.Server({ port: 8000 });

// Create HTTP server for API endpoints on port 8080
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  if (parsedUrl.pathname === '/api/water-level-history' && req.method === 'GET') {
    const range = parsedUrl.query.range || '24h';
    let intervalStart;

    const now = new Date();
    if (range === '7d') {
      intervalStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else {
      // Default to 24h
      intervalStart = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }

    // Query the database for water level records since intervalStart
    const query = `
      SELECT fecha_hora, nivel_agua
      FROM estado_bomba
      WHERE fecha_hora >= ?
      AND nivel_agua IS NOT NULL
      ORDER BY fecha_hora ASC
    `;

    db.query(query, [intervalStart], (err, results) => {
      if (err) {
        console.error('❌ Error consultando datos históricos:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Error consultando datos históricos' }));
        return;
      }

      // Format results for frontend
      const data = results.map(row => ({
        timestamp: row.fecha_hora,
        level: row.nivel_agua
      }));

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    });
  } else {
    // Not found
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Endpoint no encontrado' }));
  }
});

// Start HTTP server on port 8080
server.listen(8080, () => {
  console.log('🚀 Servidor API iniciado en puerto 8080');
});

// 📌 Conexión al puerto serial
console.log("Puerto serial:", process.env.SERIAL_PORT);
console.log("Baudrate:", process.env.SERIAL_BAUDRATE);

const port = new SerialPort({
  path: process.env.SERIAL_PORT,
  baudRate: parseInt(process.env.SERIAL_BAUDRATE),
});

const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

// Handle WebSocket connections
wss.on('connection', (ws) => {
  console.log('✅ Cliente WebSocket conectado');

  // Send initial pump state
  ws.send(JSON.stringify({
    type: 'PUMP_STATE',
    state: 'APAGADA'
  }));

  // Handle messages from clients
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === 'TOGGLE_PUMP') {
        // Send command to Arduino
        const command = data.state ? 'ON\n' : 'OFF\n';
        console.log('➡️ Enviando comando al Arduino:', command.trim());
        port.write(command, (err) => {
          if (err) {
            console.error('❌ Error enviando comando:', err);
            return;
          }
          console.log('✅ Comando enviado:', command.trim());
        });
      }
    } catch (err) {
      console.error('❌ Error procesando mensaje:', err);
    }
  });
});

// Handle serial port data
parser.on('data', (line) => {
  line = line.trim();
  console.log("🔁 Dato recibido del Arduino:", line);

  let wsData = null;
  
  if (line.startsWith("NIVEL_PORCENTAJE:")) {
    const porcentaje = parseFloat(line.split(":")[1]);
    
    // Insertar en base de datos
    db.query(
      `INSERT INTO estado_bomba (estado, nivel_agua, presion, consumo_energia)
       VALUES (?, ?, ?, ?)`,
      ["Desconocido", porcentaje, 0.0, 0.0],
      (err, results) => {
        if (err) return console.error("❌ Error BD:", err);
        console.log("✅ Nivel registrado en la BD.");
      }
    );

    // Preparar datos para WebSocket
    wsData = {
      type: 'WATER_LEVEL',
      level: porcentaje
    };
  }

  if (line === "BOMBA:ENCENDIDA" || line === "BOMBA:APAGADA") {
    const estado = line.split(":")[1];
    
    // Insertar en base de datos
    db.query(
      `INSERT INTO estado_bomba (estado, nivel_agua, presion, consumo_energia)
       VALUES (?, ?, ?, ?)`,
      [estado, null, null, null],
      (err, results) => {
        if (err) return console.error("❌ Error BD:", err);
        console.log("⚙️ Estado de bomba actualizado:", estado);
      }
    );

    // Preparar datos para WebSocket
    wsData = {
      type: 'PUMP_STATE',
      state: estado
    };
  }

  // Broadcast to all connected clients
  if (wsData) {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(wsData));
      }
    });
  }
});

port.on('open', () => {
  console.log('✅ Puerto serial conectado.');
});

port.on('error', (err) => {
  console.error('❌ Error en puerto serial:', err);
});

console.log('🚀 Servidor WebSocket iniciado en puerto 8000');
