# Proyecto DS2

Aplicación frontend construida con React, TypeScript y Vite, bajo una arquitectura modular y estándares de integración continua (CI/CD).

## Estructura del Proyecto

```text
frontend/
├── .github/workflows/  # Pipelines de CI/CD (GitHub Actions)
├── .husky/             # Git Hooks automáticos (pre-commit, commit-msg)
├── public/             # Archivos públicos servidos sin transformación
├── src/
│   ├── assets/         # Imágenes, iconos y recursos importados
│   ├── components/     # Componentes reutilizables
│   ├── data/           # Datos locales y mocks
│   ├── hooks/          # Hooks personalizados
│   ├── layouts/        # Estructuras compartidas de página
│   ├── pages/          # Vistas principales
│   ├── services/       # API e integraciones externas
│   ├── styles/         # Estilos globales y temas
│   ├── types/          # Tipos compartidos
│   ├── utils/          # Utilidades puras
│   ├── App.tsx         # Composición principal
│   └── main.tsx        # Punto de entrada
├── Dockerfile          # Multi-stage build optimizado para producción (Nginx Alpine)
├── docker-compose.yml  # Entorno de desarrollo local con recarga en caliente
├── nginx.conf          # Servidor web Nginx para SPA
├── .env.example        # Plantilla de variables de entorno documentadas
├── package.json
└── vite.config.ts
```

## Reglas de Git y Flujo de Trabajo (GitFlow Simplificado)

### 1. Estrategia de Ramas

- **`main`**: Rama de producción protegida. Despliegues estables.
- **`develop`**: Rama de integración continua y staging.
- **Ramas de tareas**:
  - `feat/*`: Nuevas características (ej: `feat/login-form`).
  - `fix/*`: Corrección de errores (ej: `fix/button-alignment`).
  - `chore/*`: Mantenimiento, dependencias o infraestructura (ej: `chore/ci-pipeline`).
  - `docs/*`: Documentación (ej: `docs/architecture-guide`).

### 2. Convención de Commits (Conventional Commits)

Los commits se validan automáticamente con **Commitlint**:
Formato: `<tipo>(<alcance>): <descripción>`

- Tipos válidos: `feat`, `fix`, `chore`, `docs`, `style`, `refactor`, `perf`, `test`, `ci`, `build`, `revert`.
- Ejemplo: `feat(auth): add user login with validation`

### 3. Git Hooks Automáticos

- **`pre-commit`**: Formatea archivos con Prettier y verifica tipos TypeScript (`tsc --noEmit`).
- **`commit-msg`**: Comprueba que el mensaje respete Conventional Commits.

## Deployment on Vercel

The deployment strategy is **blue-green style for the frontend**: the current production
deployment keeps serving users while Vercel builds a new immutable deployment after
GitHub Actions validates the code.
On a push to `main`, the pipeline runs lint, types, unit tests, build and Sonar analysis,
then Vercel builds with the Production environment without moving the production domain,
checks the staged URL, and promotes it to the production domain. A push to `develop`
deploys a Preview after the same checks. This suits the static Vite app because Vercel
handles the domain switch and retains the previous deployment for rollback. It does not
roll back Supabase database changes; database changes must remain compatible with both
frontend versions.

Setup:

1. Create a Vercel project for this repository with root directory `.`. The project's
   build command and SPA routing are defined in `vercel.json`. Git auto-deployments are
   disabled there so the GitHub Actions validation controls publication.
2. In Vercel Project Settings, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to
   **Preview** and **Production**. These are client-visible values embedded at build time;
   never use a Supabase `service_role`/secret key. Use the intended Supabase project for
   each environment. Vercel runs the deployment build with these variables; GitHub Actions
   does not need to download their values.
3. In GitHub repository Actions secrets, set `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and
   `VERCEL_PROJECT_ID`. The IDs can be found in `.vercel/project.json` after `vercel link`.
   Keep the existing `SONAR_TOKEN` configured as well. If the GitHub `production` and
   `preview` environments have separate secrets, configure the Vercel secrets there instead.
4. Push to `develop` to observe the Preview URL, then merge into `main` to see the
   production staging check and promotion in the same workflow run. Deployment URLs are
   written to each job summary.

For a production rollback, use the Vercel dashboard or `vercel rollback` with a token
authorized for the project. On a Hobby plan, CLI rollback is limited to the previous
production deployment. A successful HTTP smoke check only verifies that the SPA is
served; manually verify login and activities against Supabase in the deployed site.

## Comandos Disponibles

```bash
# Desarrollo local
npm install
npm run dev

# Calidad y Formato
npm run lint          # Análisis estático con ESLint
npm run format:check  # Verificación de formato con Prettier
npm run format        # Autoformateo de código
npm run type-check    # Verificación de tipos TypeScript

# Pruebas y Compilación
npm test              # Pruebas unitarias con Vitest
npm run build         # Build optimizado para producción
npm run preview       # Previsualizar build de producción

# Docker
docker compose up -d  # Levantar entorno de desarrollo en contenedores
```
