// Run after the build, when the Docker image is made. Writes the nginx setting that names the fonts in a Link header
// on each page. Cloudflare remembers that header and sends it ahead of the page (103 Early Hints), so the browser
// starts on the fonts while it is still waiting. The file names change with their contents, so they are read from
// the built home page. Usage: node scripts/preload-headers.mjs <output file>
import { readFileSync, writeFileSync } from "node:fs";

const html = readFileSync("dist/index.html", "utf8");
const links = [...html.matchAll(/<link rel="preload" href="([^"]+\.woff2)" as="font"/g)].map(
  ([, href]) => `<${href}>; rel=preload; as=font; type="font/woff2"; crossorigin`,
);
if (!links.length) throw new Error("No font preloads found in dist/index.html");

writeFileSync(
  process.argv[2],
  `map $sent_http_content_type $font_preload {\n    default "";\n    ~^text/html '${links.join(", ")}';\n}\n`,
);
