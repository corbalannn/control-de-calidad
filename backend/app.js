const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Pool } = require('pg');
const app = express();

app.use(cors());
app.use(bodyParser.json());

// Servir archivos estáticos de la carpeta frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Configuración de la base de datos PostgreSQL (ajusta con tus datos de Render)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'TU_URL_DE_RENDER',
  ssl: { rejectUnauthorized: false }
});

// Endpoint para guardar un control
app.post('/api/controles', async (req, res) => {
  const ctrl = req.body;
  try {
    await pool.query(
      `INSERT INTO controles (fecha, hora, franja, numero_maquina, articulo, tejedor, recibido, entregado, observaciones, firma)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [ctrl.fecha, ctrl.hora, ctrl.franja, ctrl.numero_maquina, ctrl.articulo, ctrl.tejedor, ctrl.recibido, ctrl.entregado, ctrl.observaciones, ctrl.firma]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Endpoint para consultar controles
app.get('/api/controles', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM controles ORDER BY fecha DESC, hora DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Redirigir cualquier ruta al index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor backend escuchando en puerto ${PORT}`);
});
