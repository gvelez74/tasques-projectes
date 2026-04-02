# TrackerPro — Desplegament a Vercel + Neon

## Estructura del projecte
```
trackerpro/
├── api/
│   ├── _db.js          ← connexió i inicialització de la BD
│   ├── projects.js     ← API de projectes
│   ├── tasks.js        ← API de tasques
│   └── members.js      ← API de membres i activitat
├── public/
│   └── index.html      ← l'aplicació frontend
├── package.json
├── vercel.json
└── README.md
```

---

## PAS 1 — Crear la base de dades a Neon

1. Ves a **https://neon.tech** i crea un compte gratuït
2. Crea un nou projecte → dona-li el nom que vulguis (ex: `trackerpro`)
3. Un cop creat, ves a **"Connection Details"**
4. Copia la **Connection String** — té aquest format:
   ```
   postgresql://user:password@ep-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
5. Guarda-la, la necessitaràs al Pas 3

> Les taules es creen **automàticament** la primera vegada que s'usa l'aplicació. No cal fer res més a Neon.

---

## PAS 2 — Pujar el codi a GitHub

1. Ves a **https://github.com** i crea un compte si no en tens
2. Crea un nou repositori → **New repository**
   - Nom: `trackerpro`
   - Visibilitat: **Private** (recomanat)
   - Clica **"Create repository"**
3. Puja els arxius:
   - Pots arrossegar tots els arxius directament al navegador de GitHub
   - O fer-ho amb Git si el tens instal·lat:
     ```bash
     git init
     git add .
     git commit -m "Initial commit"
     git remote add origin https://github.com/EL-TEU-USUARI/trackerpro.git
     git push -u origin main
     ```

---

## PAS 3 — Desplegar a Vercel

1. Ves a **https://vercel.com** i crea un compte (pots entrar amb GitHub)
2. Clica **"Add New Project"**
3. Selecciona el repositori `trackerpro` de GitHub
4. A la pantalla de configuració:
   - **Framework Preset**: Other
   - **Root Directory**: deixa-ho buit (`.`)
5. Obre la secció **"Environment Variables"** i afegeix:
   | Key | Value |
   |-----|-------|
   | `DATABASE_URL` | *la Connection String de Neon que has copiat* |
6. Clica **"Deploy"**
7. Al cap d'uns segons tens la URL: `https://trackerpro-xxx.vercel.app`

---

## PAS 4 — Compartir amb l'equip

Envia la URL de Vercel als membres de l'equip. Quan entrin per primera vegada se'ls demanarà el seu nom, que quedarà registrat a totes les accions que facin.

---

## Actualitzar l'aplicació

Cada vegada que facis canvis al codi i els pugis a GitHub, Vercel **redesplegarà automàticament**.

---

## Troubleshooting

**"Falta la variable DATABASE_URL"**
→ Comprova que has afegit la variable d'entorn a Vercel correctament.

**Les taules no es creen**
→ Comprova que la Connection String de Neon és correcta i que el projecte Neon és actiu.

**Error 500 a l'API**
→ Ves a Vercel → el teu projecte → "Functions" → consulta els logs d'error.
