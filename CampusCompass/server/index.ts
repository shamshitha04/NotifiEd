import express from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// During local development allow requests from the Vite dev server
if (process.env.NODE_ENV === "development" || app.get("env") === "development") {
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    // Allow requests from localhost on any port during development
    if (origin && origin.startsWith("http://localhost:")) {
      res.setHeader("Access-Control-Allow-Origin", origin);
    } else {
      res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
    }
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });
}

app.use((req: any, res: any, next: any) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson: any, ...args: any[]) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {

  // Global handlers to capture any uncaught errors or promise rejections
  // during development. These will log the error and keep the process
  // alive long enough for us to inspect the logs. In CI/production you
  // would still want the process to crash and be restarted by a
  // process manager.
  process.on("uncaughtException", (err) => {
    // eslint-disable-next-line no-console
    console.error("Uncaught Exception:", err);
  });

  process.on("unhandledRejection", (reason) => {
    // eslint-disable-next-line no-console
    console.error("Unhandled Rejection:", reason);
  });

  process.on('SIGINT', () => {
    console.error('Received SIGINT, exiting');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.error('Received SIGTERM, exiting');
    process.exit(0);
  });

  process.on('exit', (code) => {
    // eslint-disable-next-line no-console
    console.error('Process exiting with code', code);
  });

  const server = await registerRoutes(app);

  app.use((err: any, _req: any, res: any, _next: any) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    // Log the error for diagnostics but do not re-throw it. In the
    // previous setup we re-threw errors here which caused the whole
    // server process to exit during development. For a smoother dev
    // experience keep the server alive and surface the error in logs.
    log(`error ${status} ${message}`);
    // Also print the full error to stderr for a stack trace when
    // available.
    try {
      // eslint-disable-next-line no-console
      console.error(err);
    } catch (_) {
      // ignore logging failures
    }

    res.status(status).json({ message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  // Allow skipping Vite middleware in development by setting SKIP_VITE=1.
  // This is useful to run the backend and the Vite dev server separately
  // which aids debugging when the combined wrapper is unstable.
  if (app.get("env") === "development" && process.env.SKIP_VITE !== "1") {
    log("starting Vite middleware setup", "express");
    await setupVite(app, server);
    log("finished Vite middleware setup", "express");
  } else if (app.get("env") === "development" && process.env.SKIP_VITE === "1") {
    log("SKIP_VITE=1 detected — running backend only (no Vite middleware)", "express");
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  // On Windows, binding to 0.0.0.0 can sometimes behave unexpectedly with
  // certain dev environments. Bind explicitly to 127.0.0.1 on Windows and
  // to 0.0.0.0 on other platforms. Avoid passing the options object to
  // server.listen to keep the behavior explicit.
  const host = process.platform === 'win32' ? '127.0.0.1' : '0.0.0.0';

  // If reusePort wanted on non-windows cluster setups, it can be added
  // separately. For development we keep it simple and explicit.
  server.listen(port, host, () => {
    log(`serving on port ${port} (host ${host})`);
  });
})();
