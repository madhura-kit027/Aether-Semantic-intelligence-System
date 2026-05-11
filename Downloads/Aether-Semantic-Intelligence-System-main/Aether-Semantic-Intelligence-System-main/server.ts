import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { Server } from "socket.io";
import { createServer } from "http";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
import mammoth from "mammoth";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: "*" }
  });

  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // Presence & Cursors Logic
  const users = new Map();
  io.on("connection", (socket) => {
    console.log("Strategic node connected:", socket.id);
    
    socket.on("presence:join", (data) => {
      users.set(socket.id, { id: socket.id, ...data });
      io.emit("presence:update", Array.from(users.values()));
    });

    socket.on("cursor:move", (pos) => {
      socket.broadcast.emit("cursor:update", { id: socket.id, ...pos });
    });

    socket.on("disconnect", () => {
      users.delete(socket.id);
      io.emit("presence:update", Array.from(users.values()));
    });
  });

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "Aether Engine: Operational", timestamp: new Date().toISOString() });
  });

  // File Extraction Routes
  app.post("/api/extract", async (req, res) => {
    const { base64, mimeType, fileName } = req.body;
    if (!base64) return res.status(400).json({ error: "No data" });

    try {
      const buffer = Buffer.from(base64, "base64");
      let text = "";

      if (mimeType === "application/pdf") {
        try {
          console.log(`[V6-PARSER] Attempting extraction for PDF: ${fileName}`);
          
          let pdfParser: any;
          try {
            console.log(`[V7-PARSER] Attempting extraction with dynamic import`);
            const pdfModule = (await import("pdf-parse")) as any;
            
            if (typeof pdfModule.PDFParse === "function") {
              try {
                console.log(`[V7-PARSER] Found PDFParse class, attempting instantiation`);
                const instance = new pdfModule.PDFParse({ data: buffer });
                const result = await instance.getText();
                text = result.text || "";
                await instance.destroy();
              } catch (classErr: any) {
                console.warn(`[V7-PARSER] PDFParse class failed: ${classErr.message}. Trying direct call.`);
                // Some versions use it as a function despite the name
                const result = await (pdfModule.PDFParse as any)(buffer);
                text = result.text || "";
              }
            } else if (typeof pdfModule.default === "function") {
              console.log(`[V7-PARSER] Using default export function`);
              const result = await pdfModule.default(buffer);
              text = result.text || "";
            } else if (typeof pdfModule === "function") {
              console.log(`[V7-PARSER] Module itself is a function`);
              const result = await (pdfModule as any)(buffer);
              text = result.text || "";
            } else {
              throw new Error("No recognized parser structure in ESM module");
            }
          } catch (esmErr: any) {
            console.warn(`[V7-PARSER] ESM path failed: ${esmErr.message}. Falling back to CJS require.`);
            try {
              const pdfLib = require("pdf-parse");
              if (typeof pdfLib === "function") {
                const result = await pdfLib(buffer);
                text = result.text || "";
              } else if (typeof pdfLib.default === "function") {
                const result = await pdfLib.default(buffer);
                text = result.text || "";
              } else if (pdfLib.PDFParse && typeof pdfLib.PDFParse === "function") {
                const instance = new pdfLib.PDFParse({ data: buffer });
                const result = await instance.getText();
                text = result.text || "";
              } else {
                throw new Error("No recognized parser structure in CJS module");
              }
            } catch (cjsErr: any) {
              throw new Error(`All extraction paths failed. ESM: ${esmErr.message}, CJS: ${cjsErr.message}`);
            }
          }
          
          console.log(`[V6-PARSER] Extracted ${text.length} characters`);
          
          if (!text || text.trim().length === 0) {
            throw new Error("Extracted text is empty. Document might be image-based.");
          }
        } catch (pdfErr: any) {
          console.error("[V6-PARSER] FAIL:", pdfErr);
          throw new Error(`PDF Intelligence Unreadable: ${pdfErr.message}`);
        }
      } else if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        const data = await mammoth.extractRawText({ buffer });
        text = data.value;
      } else if (mimeType === "text/plain") {
        text = buffer.toString("utf-8");
      } else {
        return res.status(400).json({ error: "Unsupported format for text extraction" });
      }

      res.json({ text, fileName });
    } catch (err: any) {
      console.error("Extraction failed:", err);
      res.status(500).json({ error: err.message || "Extraction failed" });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Aether Strategic OS running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Aether server:", err);
});
