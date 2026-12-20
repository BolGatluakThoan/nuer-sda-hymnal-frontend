import { cp, access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function copyBundledOfflineAssets({
  source = path.join(projectRoot, "android", "app", "src", "main", "assets", "public", "offline"),
  destination = path.join(projectRoot, "dist", "offline"),
} = {}) {
  const requiredFiles = [
    "config.json",
    "keyboard-config.json",
    "banners.json",
    "announcements.json",
    "hymns-manifest-v1.json",
    "media/welcome-background.jpg",
  ];

  await access(path.join(path.dirname(destination), "index.html"));
  for (const file of requiredFiles) await access(path.join(source, file));
  const manifest = JSON.parse(await readFile(path.join(source, "hymns-manifest-v1.json"), "utf8"));
  if (manifest?.formatVersion !== 1 || manifest.file !== "hymns-v1.json") {
    throw new Error("The bundled hymn database manifest is invalid or unsupported.");
  }
  let bundle;
  try {
    bundle = JSON.parse(await readFile(path.join(source, manifest.file), "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const bootstrapPath = path.join(source, "hymns-bootstrap.js");
    const bootstrapSource = await readFile(bootstrapPath, "utf8").catch(() => "");
    const assignment = "window.__NUER_SDA_HYMN_BUNDLE__ = ";
    if (!bootstrapSource.startsWith(assignment)) {
      throw new Error("The bundled hymn database JSON and reusable bootstrap are both missing.");
    }
    const preloadedBundle = JSON.parse(bootstrapSource.slice(assignment.length).trim().replace(/;$/, ""));
    if (
      preloadedBundle?.manifest?.cursor !== manifest.cursor
      || preloadedBundle?.manifest?.exportedAt !== manifest.exportedAt
    ) {
      throw new Error("The reusable hymn bootstrap does not match its manifest.");
    }
    bundle = preloadedBundle.bundle;
  }
  if (
    bundle.formatVersion !== manifest.formatVersion
    || bundle.cursor !== manifest.cursor
    || bundle.exportedAt !== manifest.exportedAt
    || bundle.hymnCount !== manifest.hymnCount
    || !Array.isArray(bundle.hymns)
    || bundle.hymns.length !== manifest.hymnCount
  ) {
    throw new Error("The bundled hymn database does not match its manifest.");
  }

  const publicConfig = JSON.parse(await readFile(path.join(source, "config.json"), "utf8"));
  const previewHymns = bundle.hymns.slice(0, 40);
  const previewNumbers = new Set(previewHymns.map((hymn) => hymn.songNumber));
  for (const songNumber of publicConfig?.config?.homepage?.featuredHymns || []) {
    const featuredHymn = bundle.hymns.find((hymn) => hymn.songNumber === songNumber);
    if (featuredHymn && !previewNumbers.has(featuredHymn.songNumber)) {
      previewHymns.push(featuredHymn);
      previewNumbers.add(featuredHymn.songNumber);
    }
  }

  await mkdir(path.dirname(destination), { recursive: true });
  await cp(source, destination, { recursive: true, force: true });
  await writeFile(path.join(destination, manifest.file), `${JSON.stringify(bundle)}\n`, "utf8");
  const bootstrap = JSON.stringify(previewHymns)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
  await writeFile(
    path.join(destination, "hymns-bootstrap.js"),
    `window.__NUER_SDA_HYMN_PREVIEW__ = ${bootstrap};\n`,
    "utf8",
  );

  const htmlPath = path.join(path.dirname(destination), "index.html");
  let html = await readFile(htmlPath, "utf8");
  const bootstrapTag = '<script src="/offline/hymns-bootstrap.js"></script>';
  const backgroundPreloadTag = '<link rel="preload" as="image" href="/offline/media/welcome-background.jpg">';
  if (!html.includes(bootstrapTag) || !html.includes(backgroundPreloadTag)) {
    if (!html.includes("</head>")) throw new Error("Could not inject Android offline resources into index.html.");
    const startupResources = [
      backgroundPreloadTag,
      bootstrapTag,
    ].filter((tag) => !html.includes(tag)).join("\n");
    html = html.replace("</head>", `${startupResources}\n</head>`);
    await writeFile(htmlPath, html, "utf8");
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await copyBundledOfflineAssets();
}
