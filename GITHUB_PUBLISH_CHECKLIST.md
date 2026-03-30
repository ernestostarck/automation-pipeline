# Publicacion Segura en GitHub

## Objetivo
Checklist para publicar este proyecto sin exponer secretos, datos sensibles ni artefactos locales.

## Antes de inicializar Git

1. Confirmar que no se versionaran archivos `.env`.
2. Confirmar que `backend/uploads` y `backend/generated` esten excluidos.
3. Confirmar que no hay archivos de base de datos o dumps (`.db`, `.sqlite`, `.bak`, `.dump`).
4. Confirmar que no hay planillas reales en `sample_data`.

## Verificacion rapida

Ejecuta en `portfolio_fullstack`:

```powershell
git init
git checkout -b main
git status --short
```

Revisar que NO aparezcan:

- `backend/.env`
- `frontend/.env`
- `backend/uploads/*`
- `backend/generated/*`
- archivos de datos o backups locales

## Primer commit seguro

```powershell
git add .
git reset backend/.env frontend/.env
git commit -m "chore: initial secure repository setup"
```

## Crear repositorio remoto y push

Si usas GitHub web:

1. Crear un repositorio vacio (sin README, sin .gitignore, sin licencia).
2. Copiar URL HTTPS del repo.

Luego ejecutar:

```powershell
git remote add origin <URL_DEL_REPO>
git push -u origin main
```

## Escaneo minimo de secretos antes de push

```powershell
git grep -n "PASSWORD\|SECRET\|TOKEN\|API_KEY\|CLIENT_SECRET"
```

Si aparecen valores reales, detener push y rotar credenciales.

## Buenas practicas posteriores

1. Activar secret scanning y push protection en GitHub.
2. Usar branch protection en `main`.
3. Exigir pull request para cambios en `backend/src/auth` y `backend/src/config.js`.
4. Mantener `.env.example` actualizado sin secretos reales.
