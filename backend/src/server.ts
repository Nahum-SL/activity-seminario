
import app from "./app.js";
import { env } from "./config/env.js";
import db from "./database/knex.js";
// ===========
// ROUTES - MODULOS
// ===========
import { employeesRouter } from "./modules/employees/employees.routes.js";
import { electionsRouter } from "./modules/elections/elections.routes.js";
import { candidatesRouter } from "./modules/candidates/candidates.routes.js";
import { votingRouter } from "./modules/voting/voting.routes.js";
import { resultsRouter } from "./modules/results/results.routes.js";
import { participationRouter } from "./modules/participation/participation.routes.js";
// UTIL - PRINT ROUTES
import { collectRoutes } from "./shared/utils/printRoutes.js";

// Inicia el servidor en el puerto especificado en las variables de entorno
const server = app.listen(env.PORT, () => {
  console.log(`Server ejecutandose en http://localhost:${env.PORT}`);
  console.log(`Health check: http://localhost:${env.PORT}/api/v1/health`);
  console.log(`Environment: ${env.NODE_ENV}`);

  // Solo en desarrollo: lista los endpoints disponibles
  if (env.NODE_ENV === "development") {
    console.log("\nEndpoints disponibles:");
    console.table([
      { Método: "GET", Ruta: "/api/v1/health" },
      ...collectRoutes(employeesRouter, "/api/v1/employees"),
      ...collectRoutes(electionsRouter, "/api/v1/elections"),
      ...collectRoutes(votingRouter, "/api/v1/voting"),
      ...collectRoutes(participationRouter, '/api/v1/participation'),
      
      ...collectRoutes(resultsRouter, "/api/v1/results"),
      ...collectRoutes(candidatesRouter, "/api/v1/candidates"),
    ]);
  }
});

// Función para cerrar el servidor y la conexión a la base de datos de manera ordenada
function shutdown(signal: string): void {
  console.log(`\n${signal} recibido. Cerrando server...`);

  // Cierra el servidor y luego destruye la conexión a la base de datos
  server.close(async (error) => {
    if (error) {
      console.error("Error cerrando el server:", error);
      process.exitCode = 1;
    }

    // Cierra la conexión a la base de datos
    try {
      await db.destroy();
      console.log("Conexiones a la BD cerradas.");
    } catch (dbError) {
      console.error("Error cerrando las conexiones a la BD:", dbError);
      process.exitCode = 1;
    }
  });
}

// Escucha las señales SIGINT y SIGTERM para cerrar el servidor y la conexión a la base de datos de manera ordenada
process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
