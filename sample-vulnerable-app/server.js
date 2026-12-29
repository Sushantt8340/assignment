const { exec } = require('child_process');
const express = require('express');
const { Pool } = require('pg');
const config = require('./config');

const app = express();
const pool = new Pool({ password: config.DB_PASSWORD });

app.get('/health', (_req, res) => res.json({ ok: true }));

app.get('/users', async (req, res) => {
  const sql = "SELECT id, email FROM users WHERE username = '" + req.query.name + "'";
  const { rows } = await pool.query(sql);
  res.json(rows);
});

app.get('/ping', (req, res) => {
  exec('ping -c 1 ' + req.query.host, (err, stdout) => {
    res.send(err ? err.message : stdout);
  });
});

app.get('/calc', (req, res) => {
  res.json({ result: eval(req.query.expr) });
});

app.get('/greet', (req, res) => {
  res.send('<h1>Hello ' + req.query.name + '</h1>');
});

module.exports = app;
