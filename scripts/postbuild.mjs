import fs from "node:fs";
import path from "node:path";

if (process.env.VERCEL) {
  console.log("[postbuild] Vercel environment detected. Skipping Hostinger postbuild.");
  process.exit(0);
}

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const publicDir = path.join(distDir, "public");

// 1. Ensure dist and dist/public exist
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// 2. If dist/public exists, copy all files and folders to dist/ root
if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, distDir, { recursive: true, force: true });
}

// 3. Use the SPA shell prerendered by TanStack Start (tanstackStart.spa) as the static entry
const shellPath = path.join(distDir, "_shell.html");
if (!fs.existsSync(shellPath)) {
  throw new Error(
    "[postbuild] dist/_shell.html not found: enable tanstackStart.spa in vite.config.ts.",
  );
}
const indexHtmlContent = fs.readFileSync(shellPath, "utf8");
fs.rmSync(shellPath);

for (const prerendered of ["index.html", "404/index.html"]) {
  if (!fs.existsSync(path.join(distDir, prerendered))) {
    throw new Error(
      `[postbuild] dist/${prerendered} not prerendered: check tanstackStart.prerender.`,
    );
  }
}
const notFoundHtml = fs
  .readFileSync(path.join(distDir, "404", "index.html"), "utf8")
  .replace(/<link rel="modulepreload"[^>]*>/g, "")
  .replace(/<script(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/g, "");
fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf8");
fs.rmSync(path.join(distDir, "404"), { recursive: true });
fs.writeFileSync(path.join(distDir, "200.html"), indexHtmlContent, "utf8");

// 5. Ensure Hostinger / Apache files (.htaccess, og.php, api/) are copied to dist/ root
const filesToCopy = [
  { src: path.join(rootDir, "public", ".htaccess"), dest: path.join(distDir, ".htaccess") },
  { src: path.join(rootDir, "public", "og.php"), dest: path.join(distDir, "og.php") },
];

for (const { src, dest } of filesToCopy) {
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
}

const apiSrcDir = path.join(rootDir, "public", "api");
const apiDestDir = path.join(distDir, "api");
if (fs.existsSync(apiSrcDir)) {
  fs.cpSync(apiSrcDir, apiDestDir, { recursive: true, force: true });
}

for (const envFile of [".env.local", ".env"]) {
  if (fs.existsSync(path.join(rootDir, envFile))) process.loadEnvFile(path.join(rootDir, envFile));
}
const wompiKeys = ["WOMPI_PUBLIC_KEY", "WOMPI_INTEGRITY_SECRET", "WOMPI_EVENTS_SECRET"];
if (process.env.WOMPI_PUBLIC_KEY) {
  const phpString = (value) => `'${value.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
  const entries = wompiKeys
    .map((key) => `  ${phpString(key)} => ${phpString(process.env[key] ?? "")},`)
    .join("\n");
  fs.mkdirSync(apiDestDir, { recursive: true });
  fs.writeFileSync(
    path.join(apiDestDir, ".wompi-config.php"),
    `<?php\n\nreturn [\n${entries}\n];\n`,
    "utf8",
  );
  console.log("[postbuild] Configuración de Wompi generada en dist/api/.wompi-config.php.");
} else {
  console.warn("[postbuild] WOMPI_PUBLIC_KEY no definida: /donar no podrá iniciar pagos.");
}

// 6. Generate metadata-catalog.json for dynamic OpenGraph crawler bridge (og.php)
const metadataCatalog = {
  "/": {
    title: "FUNASF Colombia | Fundación Internacional Amigos Sin Fronteras",
    description:
      "Portal oficial de FUNASF en Colombia. Programas de formación técnica y becas de hasta el 90 % en alianza con instituciones educativas.",
    image: "https://funasf.com/og-image.png",
    type: "website",
  },
  "/estudia": {
    title: "Convocatoria de Becas del 90% y Programas Técnicos | FUNASF Colombia",
    description:
      "Accede a formación técnica laboral de alta demanda con becas de hasta el 90%. Sedes en Cali y Atlántico con modalidad virtual y presencial.",
    image: "https://funasf.com/og-image.png",
    type: "website",
  },
  "/inscripcion": {
    title: "Postulación a Becas de hasta el 90% | FUNASF Colombia",
    description:
      "Diligencia tu solicitud en línea para asegurar tu cupo becado en programas de salud, administración, SST y educación.",
    image: "https://funasf.com/og-image.png",
    type: "website",
  },
  "/quienes-somos": {
    title: "Quiénes Somos — Nuestra Historia, Misión y Visión | FUNASF Colombia",
    description:
      "Conoce el propósito social y la trayectoria de la Fundación Internacional Amigos Sin Fronteras transformando vidas a través de la educación.",
    image: "https://funasf.com/og-image.png",
    type: "website",
  },
  "/contacto": {
    title: "Contacto Oficial y Sede Cali | FUNASF Colombia",
    description:
      "Líneas de atención WhatsApp (+57 313 577 9384), correo info@funasf.com y ubicación física de nuestra sede principal en Cali.",
    image: "https://funasf.com/og-image.png",
    type: "website",
  },
  "/portal-estudiantil": {
    title: "Portal Estudiantil | FUNASF Colombia — Calificaciones y Aula",
    description:
      "Acceso exclusivo para estudiantes activos de FUNASF: consulta de notas, cronogramas académicos y aulas virtuales.",
    image: "https://funasf.com/og-image.png",
    type: "website",
  },
};

// Parse Programas Académicos con imagen enriquecida
try {
  const programasFile = fs.readFileSync(path.join(rootDir, "src", "data", "programas.ts"), "utf8");
  const progBlocks = programasFile.split(/\{\s*slug:\s*"/);
  for (const block of progBlocks.slice(1)) {
    const slugMatch = block.match(/^([^"]+)"/);
    const nombreMatch = block.match(/nombre:\s*"([^"]+)"/);
    const imgMatch = block.match(/imagenUrl:\s*"([^"]+)"/);
    const descMatch = block.match(/descripcion:\s*"([^"]+)"/);

    if (slugMatch && nombreMatch) {
      const slug = slugMatch[1];
      const nombre = nombreMatch[1];
      const desc = descMatch
        ? descMatch[1]
        : `Programa de formación laboral en ${nombre} con becas institucionales de hasta 90%.`;
      const img = imgMatch ? imgMatch[1] : "https://funasf.com/og-image.png";

      metadataCatalog[`/programas/${slug}`] = {
        title: `${nombre} | Programa Académico FUNASF`,
        description: desc.slice(0, 190) + "...",
        image: img.startsWith("http") ? img : `https://funasf.com${img}`,
        type: "article",
      };
    }
  }
} catch (err) {
  console.warn("[postbuild] Advertencia procesando programas para metadata-catalog:", err);
}

// Parse Artículos de Blog con imagen de portada enriquecida
try {
  const apiFile = fs.readFileSync(path.join(rootDir, "src", "services", "api.ts"), "utf8");
  const postBlocks = apiFile.split(/\{\s*id:\s*"post-/);
  for (const block of postBlocks.slice(1)) {
    const slugMatch = block.match(/slug:\s*"([^"]+)"/);
    const tituloMatch = block.match(/titulo:\s*"([^"]+)"/);
    const resumenMatch = block.match(/resumen:\s*"([^"]+)"/);
    const imgMatch = block.match(/imagenPortada:\s*"([^"]+)"/);

    if (slugMatch && tituloMatch) {
      const slug = slugMatch[1];
      const titulo = tituloMatch[1];
      const desc = resumenMatch ? resumenMatch[1] : "";
      const img = imgMatch ? imgMatch[1] : "/og-image.png";

      metadataCatalog[`/blog/${slug}`] = {
        title: `${titulo} | Blog FUNASF`,
        description: desc.slice(0, 190),
        image: img.startsWith("http") ? img : `https://funasf.com${img}`,
        type: "article",
      };
    }
  }
} catch (err) {
  console.warn("[postbuild] Advertencia procesando blog para metadata-catalog:", err);
}

fs.writeFileSync(
  path.join(distDir, "metadata-catalog.json"),
  JSON.stringify(metadataCatalog, null, 2),
  "utf8",
);
console.log(
  `[postbuild] metadata-catalog.json generado con ${Object.keys(metadataCatalog).length} rutas.`,
);

// 7. Generate Subdomain directory for Hostinger subcarpeta estudiantes.funasf.com
const estudiantesDir = path.join(distDir, "estudiantes");
if (!fs.existsSync(estudiantesDir)) {
  fs.mkdirSync(estudiantesDir, { recursive: true });
}
fs.writeFileSync(path.join(estudiantesDir, "index.html"), indexHtmlContent, "utf8");
fs.writeFileSync(
  path.join(estudiantesDir, ".htaccess"),
  `<IfModule mod_rewrite.c>\n  RewriteEngine On\n  RewriteBase /\n  RewriteCond %{REQUEST_FILENAME} -f [OR]\n  RewriteCond %{REQUEST_FILENAME} -d\n  RewriteRule ^ - [L]\n  RewriteRule ^ index.html [L]\n</IfModule>\n`,
  "utf8",
);
console.log(
  "[postbuild] Soporte para subdominio estudiantes.funasf.com configurado en dist/estudiantes/.",
);

// 8. Cleanup Cloudflare Nitro Server artifacts to save Hostinger inodes & storage
const serverDir = path.join(distDir, "server");
if (fs.existsSync(serverDir)) {
  fs.rmSync(serverDir, { recursive: true, force: true });
}

const unneededFiles = [
  path.join(distDir, "wrangler.json"),
  path.join(distDir, "nitro.json"),
  path.join(distDir, "_headers"),
  path.join(distDir, "public"),
];

for (const filePath of unneededFiles) {
  if (fs.existsSync(filePath)) {
    fs.rmSync(filePath, { recursive: true, force: true });
  }
}

console.log("[postbuild] Paquete optimizado exitosamente para Hostinger Shared Web Hosting.");
