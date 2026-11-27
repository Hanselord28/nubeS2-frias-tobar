/**
 * Servicio de la API — Mesa de Ayuda del Instituto (Node.js)
 * Computación en la Nube — Evaluación Final
 * NO MODIFICAR ESTE ARCHIVO.
 */
'use strict';

const http = require('http');
const mysql = require('mysql2/promise');

const REQUERIDAS = ['API_PUERTO', 'BD_SERVIDOR', 'BD_PUERTO', 'BD_NOMBRE', 'BD_USUARIO', 'BD_CLAVE'];
const faltan = REQUERIDAS.filter((v) => !process.env[v]);
if (faltan.length) {
  console.error(`[api] ERROR: faltan variables de entorno: ${faltan.join(' ')}`);
  process.exit(1);
}

const pool = mysql.createPool({
  host: process.env.BD_SERVIDOR,
  port: Number(process.env.BD_PUERTO),
  database: process.env.BD_NOMBRE,
  user: process.env.BD_USUARIO,
  password: process.env.BD_CLAVE,
  connectionLimit: 5,
  connectTimeout: 3000,
  dateStrings: true,
});

function responder(res, codigo, datos) {
  res.writeHead(codigo, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(datos));
}

function leerCuerpo(req) {
  return new Promise((resolve) => {
    let datos = '';
    req.on('data', (trozo) => {
      datos += trozo;
      if (datos.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try { resolve(JSON.parse(datos || '{}')); } catch { resolve({}); }
    });
  });
}

const servidor = http.createServer(async (req, res) => {
  const ruta = new URL(req.url, 'http://localhost').pathname;
  try {
    if (req.method === 'GET' && ruta === '/estado') {
      await pool.query('SELECT 1');
      return responder(res, 200, { estado: 'ok', servicio: 'solicitudes' });
    }

    if (req.method === 'GET' && ruta === '/api/areas') {
      const [filas] = await pool.query('SELECT id, nombre FROM areas ORDER BY id');
      return responder(res, 200, filas);
    }

    if (req.method === 'GET' && ruta === '/api/solicitudes') {
      const [filas] = await pool.query(
        `SELECT s.id, s.asunto, a.nombre AS area, s.estado, s.registrada_en
           FROM solicitudes s
           JOIN areas a ON a.id = s.area_id
          ORDER BY s.id`
      );
      return responder(res, 200, filas);
    }

    if (req.method === 'POST' && ruta === '/api/solicitudes') {
      const cuerpo = await leerCuerpo(req);
      const asunto = String(cuerpo.asunto || '').trim();
      const area = parseInt(cuerpo.area_id, 10) || 0;
      if (!asunto || area <= 0) {
        return responder(res, 400, { error: 'Se requiere asunto y area_id' });
      }
      const [r] = await pool.execute(
        "INSERT INTO solicitudes (asunto, area_id, estado) VALUES (?, ?, 'pendiente')",
        [asunto, area]
      );
      return responder(res, 201, { id: r.insertId, asunto });
    }

    return responder(res, 404, { error: 'Ruta no encontrada' });
  } catch (e) {
    console.error(`[api] Error de base de datos: ${e.message}`);
    return responder(res, 503, { error: 'Base de datos no disponible', detalle: e.message });
  }
});

servidor.listen(Number(process.env.API_PUERTO), '0.0.0.0', () => {
  console.log(
    `[api] Node escuchando en 0.0.0.0:${process.env.API_PUERTO}  ` +
      `(BD -> ${process.env.BD_SERVIDOR}:${process.env.BD_PUERTO}/${process.env.BD_NOMBRE})`
  );
});

process.on('SIGTERM', () => servidor.close(() => pool.end().then(() => process.exit(0))));
