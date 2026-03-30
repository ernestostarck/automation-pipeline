# SheetFlow Automation Hub

Guia tecnica del sistema con enfoque de ingenieria: arquitectura, operacion, limites, riesgos y runbook.

## 1. Resumen ejecutivo

SheetFlow es una plataforma fullstack para automatizar procesamiento de planillas XLSX desde dos fuentes:

- upload directo de archivo
- URL remota (OneDrive, SharePoint, Google Sheets u origen compatible)

La arquitectura separa claramente:

- Frontend como capa de trigger y observabilidad
- Backend Node como orquestador transaccional y capa de seguridad
- Motor Python como capa de ejecucion de negocio

Objetivo operativo: convertir archivos heterogeneos en salidas repetibles, auditables y trazables por empresa.

## 2. Principios de diseno

- Single orchestration endpoint para automatizacion: POST /api/automation/run
- Separacion de responsabilidades entre UI, API y motor de ejecucion
- Trazabilidad persistida por corrida para analisis post-mortem
- Limpieza de temporales para minimizar residuo operativo
- Multi-tenant logico por company_normalized

## 3. Arquitectura del sistema

### 3.1 Frontend

Stack:

- React 18
- Vite
- Axios
- Bootstrap 5.3.8

Responsabilidades:

- autenticacion local/OAuth (segun configuracion)
- disparar ejecucion de automatizacion
- observar estado operativo e historial
- visualizar resultados y artefactos generados

No-responsabilidades:

- no decide logica de clasificacion de planilla
- no implementa deteccion de dominio
- no ejecuta transformaciones de negocio

### 3.2 Backend

Stack:

- Node.js + Express
- Passport + express-session + connect-pg-simple
- Multer para upload controlado
- PostgreSQL para estado y auditoria

Responsabilidades:

- control de acceso y sesion
- validacion de entradas
- enrutamiento canonico de automatizacion
- persistencia de corridas
- exposicion de artefactos en /files
- normalizacion de errores para consumo de UI

### 3.3 Motor Python

Responsabilidad central:

- ejecutar procesamiento de negocio de planillas
- resolver deteccion operativa dentro del motor (no en Node)

Artefactos principales:

- run_dashboard.py
- procesar_ventas.py
- pipeline/main.py

## 4. Flujo operativo canonico

1. Usuario autenticado envia archivo o sourceUrl.
2. Backend recibe POST /api/automation/run.
3. Backend descarga remoto o recibe upload y prepara contexto.
4. Backend invoca motor Python con processType solicitado.
5. Motor genera salida y backend publica URL en /files si aplica.
6. Backend registra corrida en automation_runs.
7. Frontend consulta overview, runs y resultados.

## 5. Superficie de API actual

### 5.1 Salud y autenticacion

- GET /api/health
- GET /auth/status
- POST /auth/local-login
- POST /auth/local-register
- POST /auth/logout

### 5.2 Dominio de automatizacion

- POST /api/automation/run
- GET /api/runs
- GET /api/runs/:id
- GET /api/runs/:id/results
- GET /api/dashboard/overview

### 5.3 Endpoints de soporte legacy (manual tooling)

- POST /api/python/run-dashboard
- POST /api/python/generate-simulated-xlsx

Nota: rutas legacy de deteccion y process-upload/process-remote fueron retiradas del backend.

## 6. Modelo de datos relevante

Tablas principales:

- oauth_users
- local_users
- tasks
- automation_runs

Campos clave de aislamiento logico:

- local_users.company_normalized
- tasks.company_name
- automation_runs.company_name

## 7. Seguridad y controles

- sesiones HTTP-only con expiracion
- CORS restringido por FRONTEND_URL
- Helmet habilitado
- limite de tamano de upload y validacion de extension xlsx
- limpieza de archivos temporales tras cada corrida
- errores tecnicos encapsulados por mapper de mensajes de usuario

## 8. Configuracion

### 8.1 Backend (.env)

Core:

- NODE_ENV
- PORT
- FRONTEND_URL
- SESSION_SECRET

Database:

- PGHOST
- PGPORT
- PGDATABASE
- PGUSER
- PGPASSWORD

Auth local:

- LOCAL_AUTH_ENABLED
- LOCAL_AUTH_USERNAME
- LOCAL_AUTH_EMAIL
- LOCAL_AUTH_FULL_NAME
- LOCAL_AUTH_COMPANY
- LOCAL_AUTH_PASSWORD

OAuth2 opcional:

- OAUTH2_AUTHORIZATION_URL
- OAUTH2_TOKEN_URL
- OAUTH2_CLIENT_ID
- OAUTH2_CLIENT_SECRET
- OAUTH2_CALLBACK_URL
- OAUTH2_SCOPE

Python bridge:

- PYTHON_CMD
- PYTHON_DASHBOARD_SCRIPT
- PYTHON_VENTAS_SCRIPT
- PYTHON_PIPELINE_SCRIPT
- PYTHON_PIPELINE_THRESHOLDS_FILE
- PYTHON_SIMULATED_XLSX_SCRIPT

### 8.2 Frontend (.env)

- VITE_APP_NAME
- VITE_APP_TAGLINE
- VITE_STACK_LABEL
- VITE_MAX_UPLOAD_MB

## 9. Runbook local

Prerequisitos:

- Node.js 18+
- Docker Desktop
- Python disponible en PATH

### 9.1 Levantar base de datos

Desde la raiz de portfolio_fullstack:

- docker compose up -d

### 9.2 Backend

- cd backend
- copy .env.example .env
- npm install
- npm run db:init
- npm run db:seed
- npm run dev

Servicio esperado: http://localhost:4000

### 9.3 Frontend

- cd frontend
- copy .env.example .env
- npm install
- npm run dev

App esperada: http://localhost:5173

## 10. Estrategia de observabilidad operativa

Metrica minima recomendada para produccion:

- latencia p50/p95/p99 de POST /api/automation/run
- tasa de error por tipo de sourceKind
- tiempo de descarga remota vs tiempo de procesamiento Python
- cantidad de corridas por empresa y por estado

Eventos operativos recomendados:

- inicio de corrida
- fin de corrida (success/error)
- tiempo total de ejecucion
- codigo de error normalizado

## 11. Riesgos y mitigaciones

Riesgo: origen remoto inestable o lento.
Mitigacion: timeout, mensajes de error normalizados, reintento manual desde UI.

Riesgo: variabilidad alta en estructura XLSX.
Mitigacion: concentrar deteccion y logica adaptativa en motor Python.

Riesgo: crecimiento de carga sin cola asincrona.
Mitigacion: roadmap de job queue y workers desacoplados.

## 12. Estado actual y roadmap

Estado actual:

- endpoint unico de automatizacion implementado
- rutas legacy de deteccion/procesamiento retiradas
- frontend alineado al contrato POST /api/automation/run

Proximas fases sugeridas:

- procesamiento asincrono con cola y reintentos
- observabilidad centralizada y dashboards
- hardening de gobernanza (RBAC por empresa)
- SLOs formales con budget de error
