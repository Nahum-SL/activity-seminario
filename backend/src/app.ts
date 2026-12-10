import express from "express";

// CORS (Cross-Origin Resource Sharing) es un mecanismo que permite que los recursos de
// una aplicación web sean solicitados desde otro dominio distinto al que sirve la aplicación.
import cors from "cors";
// Helmet es un middleware de seguridad para Express que ayuda a proteger la aplicación
// de algunas vulnerabilidades web conocidas al establecer encabezados HTTP apropiados.
import helmet from "helmet";

// Necesarios para el levante del /frontend
import fs from "node:fs";
import path from "node:path";
// ENVIROMENTS
import { env } from "./config/env.js";
// ===========
// MODULOS
// ===========
import { employeesRouter } from "./modules/employees/employees.routes.js";

// ===========
// HANDLER ERRORS
// ===========
// Importa la clase NotFoundError desde el archivo de errores personalizado
import { NotFoundError } from "./shared/errors/AppError.js";
// Importa el middleware de manejo de errores
// ===========
// MIDDLEWARES
// ===========
import { errorHandler } from "./shared/middlewares/error.middleware.js";
import { electionsRouter } from "./modules/elections/elections.routes.js";
import { candidatesRouter } from "./modules/candidates/candidates.routes.js";
import { votingRouter } from "./modules/voting/voting.routes.js";
import { resultsRouter } from "./modules/results/results.routes.js";
import { participationRouter } from "./modules/participation/participation.routes.js";

// APLICATION
const app = express();

// Funciona igual desde src/app.ts (tsx) y desde dist/app.js (compilado).
const frontendDist = path.resolve(import.meta.dirname, "../../frontend/dist");

// Detrás de un proxy inverso (Nginx, etc.). Ajusta el número a los saltos reales.
app.set("trust proxy", 0);

// ======================================
// Seguridad y análisis de solicitudes
// ======================================

// helmet(): configura cabeceras HTTP de seguridad.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: { "upgrade-insecure-requests": null },
    },
  }),
);
// cors(): habilita CORS con su configuración predeterminada. Más adelante restringiremos los orígenes permitidos.
app.use(
  cors({
    // p. ej. "http://localhost:5173"; omite cors() si usas proxy de Vite
  }),
);
app.use(express.json({ limit: "1mb" }));
// /api/health: permite comprobar que Express está respondiendo.
app.use(express.urlencoded({ extended: true }));

// Health check Publico - Endpoint para verificar el estado de la API
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Activity Seminario API is running",
    timestamp: new Date().toISOString(),
  });
});

// Módulos con prefijo propio
app.use("/api/v1/employees", employeesRouter);
app.use("/api/v1/elections", electionsRouter);
app.use("/api/v1/voting", votingRouter);
app.use('/api/v1/participation', participationRouter);

// Módulos con rutas completas (/assets/:id/..., /maintenance/:id/close, etc.)
app.use('/api/v1/elections/:electionId/candidates', candidatesRouter);
app.use('/api/v1/elections/:electionId/results', resultsRouter);

// Una ruta /api inexistente debe seguir respondiendo JSON, no el index.html.
app.use("/api", (_req, _res, next) => {
  next(new NotFoundError("La ruta solicitada no existe"));
});

// Solo en producción y si el build existe.
if (env.NODE_ENV === "production") {
  if (!fs.existsSync(frontendDist)) {
    throw new Error(
      `No se encontró el build del frontend en ${frontendDist}. Ejecuta pnpm build:all`,
    );
  }
  app.use(express.static(frontendDist, { index: false }));

  // Fallback de la SPA: /activos/INV-0001 (la URL del QR) y el resto de rutas de React.
  // En Express 5 el comodín debe llevar nombre.
  app.get("/{*splat}", (_req, res) => {
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(frontendDist, "index.html"));
  });
}

// 404 handler - Middleware para manejar rutas no encontradas
app.use((_req, _res, next) => {
  next(new NotFoundError("La ruta solicitada no existe"));
});

app.use(errorHandler);

export default app;
