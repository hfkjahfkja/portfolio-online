import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";

const defaultMediaRoot = "F:\\作品墙";
const mediaRoot = path.resolve(process.env.PORTFOLIO_MEDIA_DIR || defaultMediaRoot);

const contentTypes = new Map([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
  [".gif", "image/gif"]
]);

function isInsideRoot(filePath) {
  const relative = path.relative(mediaRoot, filePath);
  return relative && !relative.startsWith("..") && !path.isAbsolute(relative);
}

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5173,
    fs: {
      allow: [process.cwd(), mediaRoot]
    }
  },
  plugins: [
    {
      name: "portfolio-media-proxy",
      configureServer(server) {
        server.middlewares.use("/media", (req, res) => {
          const rawPath = (req.url || "").split("?")[0].replace(/^\/+/, "");
          let decodedPath = "";

          try {
            decodedPath = decodeURIComponent(rawPath);
          } catch {
            res.statusCode = 400;
            res.end("Bad media path");
            return;
          }

          const filePath = path.resolve(mediaRoot, decodedPath);
          if (!isInsideRoot(filePath) || !fs.existsSync(filePath)) {
            res.statusCode = 404;
            res.end("Media not found");
            return;
          }

          const stat = fs.statSync(filePath);
          if (!stat.isFile()) {
            res.statusCode = 404;
            res.end("Media not found");
            return;
          }

          res.setHeader("Content-Type", contentTypes.get(path.extname(filePath).toLowerCase()) || "application/octet-stream");
          res.setHeader("Cache-Control", "public, max-age=86400");
          fs.createReadStream(filePath).pipe(res);
        });

        server.middlewares.use("/brand-logo.jpg", (_req, res) => {
          const logoPath = path.resolve("F:\\LOGO.JPG");
          if (!fs.existsSync(logoPath)) {
            res.statusCode = 404;
            res.end("Logo not found");
            return;
          }

          res.setHeader("Content-Type", "image/jpeg");
          res.setHeader("Cache-Control", "public, max-age=86400");
          fs.createReadStream(logoPath).pipe(res);
        });
      }
    }
  ]
});
