// ═══════════════════════════════════════════════════════════
//  LE JARDIN BY PASS — Serveur Node.js
//  Commandes : node server.js
//  Accès     : http://[IP_DU_PC]:3000
// ═══════════════════════════════════════════════════════════

const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const sqlite3    = require('sqlite3').verbose();
const path       = require('path');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server);

// ── BASE DE DONNÉES ─────────────────────────────────────────
const db = new sqlite3.Database('jardin.db');

// Création des tables si elles n'existent pas
db.run(`
  CREATE TABLE IF NOT EXISTS commandes (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    numero       TEXT NOT NULL,
    serveur      TEXT NOT NULL,
    table_nom    TEXT NOT NULL,
    items        TEXT NOT NULL,
    note         TEXT,
    total        INTEGER NOT NULL,
    heure        TEXT NOT NULL,
    date         TEXT NOT NULL DEFAULT '',
    heure_valid  TEXT,
    statut       TEXT DEFAULT 'en_attente'
  )
`);

// ── FICHIERS STATIQUES ───────────────────────────────────────
// Le serveur sert le fichier HTML directement
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// ── API REST ─────────────────────────────────────────────────

// Récupérer toutes les commandes en attente (pour la cuisine)
app.get('/api/commandes/attente', (req, res) => {
  db.all("SELECT * FROM commandes WHERE statut = 'en_attente' ORDER BY id ASC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(r => ({ ...r, items: JSON.parse(r.items) })));
  });
});

// Récupérer l'historique complet
app.get('/api/commandes/historique', (req, res) => {
  db.all("SELECT * FROM commandes WHERE statut = 'validee' ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(r => ({ ...r, items: JSON.parse(r.items) })));
  });
});

// Stats par jour (ex: /api/stats/jour?date=2026-04-22)
app.get('/api/stats/jour', (req, res) => {
  const date = req.query.date || new Date().toISOString().split('T')[0];
  db.all("SELECT * FROM commandes WHERE statut = 'validee' AND date = ? ORDER BY id DESC", [date], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const data = rows.map(r => ({ ...r, items: JSON.parse(r.items) }));
    res.json({
      date,
      total: data.reduce((a, c) => a + c.total, 0),
      nombre: data.length,
      commandes: data
    });
  });
});

// Stats par semaine (7 derniers jours)
app.get('/api/stats/semaine', (req, res) => {
  db.all(`SELECT date, SUM(total) as total_jour, COUNT(*) as nombre_jour
          FROM commandes WHERE statut = 'validee'
          AND date >= date('now', '-7 days')
          GROUP BY date ORDER BY date DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({
      total: rows.reduce((a, r) => a + r.total_jour, 0),
      parJour: rows
    });
  });
});

// Stats par mois
app.get('/api/stats/mois', (req, res) => {
  db.all(`SELECT date, SUM(total) as total_jour, COUNT(*) as nombre_jour
          FROM commandes WHERE statut = 'validee'
          AND date >= date('now', '-30 days')
          GROUP BY date ORDER BY date DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({
      total: rows.reduce((a, r) => a + r.total_jour, 0),
      parJour: rows
    });
  });
});

// ── SOCKET.IO — TEMPS RÉEL ───────────────────────────────────
io.on('connection', (socket) => {
  console.log('📱 Écran connecté :', socket.id);

  // 1. Un écran de commande envoie une nouvelle commande
  socket.on('nouvelle_commande', (commande) => {
    console.log('🧾 Nouvelle commande reçue :', commande.numero);

    const date = new Date().toISOString().split('T')[0]; // Format : 2026-04-22
    db.run(
      `INSERT INTO commandes (numero, serveur, table_nom, items, note, total, heure, date, statut)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'en_attente')`,
      [commande.numero, commande.serveur, commande.table,
       JSON.stringify(commande.items), commande.note || '', commande.total, commande.heure, date],
      function(err) {
        if (err) { console.error('Erreur DB:', err); return; }
        const commandeAvecId = { ...commande, dbId: this.lastID };
        io.emit('commande_recue', commandeAvecId);
        console.log('📡 Commande diffusée à tous les écrans');
      }
    );
  });

  // 2. La cuisine valide une commande
  socket.on('valider_commande', ({ dbId, numero }) => {
    console.log('✅ Commande validée :', numero);
    const heure = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    db.run("UPDATE commandes SET statut = 'validee', heure_valid = ? WHERE id = ?", [heure, dbId], (err) => {
      if (err) { console.error('Erreur DB:', err); return; }
      io.emit('commande_validee', { dbId, numero, heureValidation: heure });
      console.log('📡 Validation diffusée');
    });
  });

  socket.on('disconnect', () => {
    console.log('📴 Écran déconnecté :', socket.id);
  });
});

// ── DÉMARRAGE ────────────────────────────────────────────────
const PORT = 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('🌿 ══════════════════════════════════════════');
  console.log('   LE JARDIN BY PASS — Serveur démarré');
  console.log('   Accès local    : http://localhost:' + PORT);
  console.log('');
  console.log('   ⚠️  Pour trouver votre adresse réseau :');
  console.log('   Windows : ipconfig  →  Adresse IPv4');
  console.log('   Mac/Linux : ifconfig → inet');
  console.log('   Exemple : http://192.168.1.10:' + PORT);
  console.log('🌿 ══════════════════════════════════════════');
  console.log('');
});
