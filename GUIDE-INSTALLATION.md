# 🌿 Le Jardin By Pass — Guide d'installation

## Ce que tu reçois

```
serveur/
├── server.js          ← Le cerveau du système
├── package.json       ← Liste des dépendances
└── public/
    └── index.html     ← L'application (commande + cuisine + historique)
```

---

## Étape 1 — Installer Node.js sur le PC serveur

1. Va sur **https://nodejs.org**
2. Télécharge la version **LTS** (la plus stable)
3. Installe-le normalement (suivre les étapes, tout laisser par défaut)
4. Pour vérifier que c'est bien installé, ouvre un terminal et tape :
   ```
   node --version
   ```
   Tu dois voir quelque chose comme `v20.x.x`

---

## Étape 2 — Installer les dépendances du projet

1. Copie le dossier `serveur/` sur le PC
2. Ouvre un terminal **dans ce dossier**
   - Windows : clic droit dans le dossier → "Ouvrir dans le terminal"
   - Mac : ouvre Terminal, tape `cd ` puis glisse le dossier
3. Tape cette commande :
   ```
   npm install
   ```
   Attends que tout se télécharge (environ 1 minute)

---

## Étape 3 — Démarrer le serveur

Dans le même terminal, tape :
```
node server.js
```

Tu verras apparaître :
```
🌿 ══════════════════════════════════════════
   LE JARDIN BY PASS — Serveur démarré
   Accès local    : http://localhost:3000
   Adresse réseau : http://192.168.x.x:3000
🌿 ══════════════════════════════════════════
```

**⚠️ Ne ferme pas cette fenêtre — le serveur doit rester ouvert !**

---

## Étape 4 — Trouver l'adresse IP du PC serveur

### Sur Windows :
1. Ouvre un **nouveau** terminal (le serveur tourne déjà dans l'autre)
2. Tape : `ipconfig`
3. Cherche **"Adresse IPv4"** → exemple : `192.168.1.10`

### Sur Mac/Linux :
1. Ouvre un **nouveau** terminal
2. Tape : `ifconfig` ou `ip addr`
3. Cherche **"inet"** → exemple : `192.168.1.10`

---

## Étape 5 — Connecter les tablettes/écrans

Sur **chaque tablette ou écran** :
1. Connecte-les au même réseau WiFi que le PC serveur
2. Ouvre le navigateur (Chrome de préférence)
3. Tape l'adresse : `http://192.168.1.10:3000`
   *(remplace par ta vraie adresse IP)*

**Tous les écrans sont maintenant connectés en temps réel !**

---

## Résumé du réseau

```
[Routeur WiFi local]
       │
       ├── PC Serveur (192.168.1.10) → node server.js
       ├── Tablette Caisse  → http://192.168.1.10:3000
       ├── Tablette Salle   → http://192.168.1.10:3000
       └── Écran Cuisine    → http://192.168.1.10:3000
```

---

## En cas de problème

| Problème | Solution |
|----------|----------|
| "npm non reconnu" | Node.js n'est pas bien installé, recommencer étape 1 |
| Page blanche | Vérifier que le serveur tourne (étape 3) |
| Tablette ne charge pas | Vérifier que tout est sur le même WiFi |
| Commande pas reçue en cuisine | Rafraîchir la page de la cuisine |

---

## Démarrage rapide chaque jour

1. Allumer le PC serveur
2. Ouvrir le terminal dans le dossier `serveur/`
3. Taper : `node server.js`
4. Ouvrir le navigateur sur les tablettes → l'adresse IP

C'est tout ! 🌿
