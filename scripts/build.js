import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, transform } from 'esbuild';
import { minify as minifyHtml } from 'html-minifier-terser';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');
const ensureDir = (file) => fs.mkdirSync(path.dirname(file), { recursive: true });

const excludedDirectories = new Set(['tests', 'node_modules', '.git', '.kilo', 'backups', 'tools']);
const excludedFiles = /(?:\.test\.(?:mjs|js)$|\.bak$|\.map$|\.md$|\.log$|\.tsbuildinfo$)/i;

async function buildScript(entryPoints, outfile, format = 'iife') {
  ensureDir(outfile);
  const stdin = entryPoints.length === 1 && entryPoints[0]?.stdin ? entryPoints[0].stdin : undefined;
  await build({
    ...(stdin ? { stdin } : { entryPoints }),
    bundle: true,
    minify: true,
    sourcemap: false,
    sourcesContent: false,
    legalComments: 'none',
    format,
    target: ['es2020'],
    outfile,
    platform: 'browser',
    charset: 'utf8'
  });
}

async function copyFile(srcPath, destPath) {
  const ext = path.extname(srcPath).toLowerCase();
  ensureDir(destPath);
  if (ext === '.css') {
    const source = fs.readFileSync(srcPath, 'utf8');
    const { code } = await transform(source, { loader: 'css', minify: true, target: 'es2020' });
    fs.writeFileSync(destPath, code, 'utf8');
    return;
  }
  if (ext === '.html') {
    let html = fs.readFileSync(srcPath, 'utf8');
    const relative = path.relative(rootDir, srcPath).replaceAll('\\', '/');
    html = rewriteScriptReferences(html, relative);
    html = html.replaceAll('js/scroll-reveal.js', 'js/scroll-reveal.min.js');
    html = html.replace(/\/\*[#@]\s*sourceMappingURL=[^*]+\*\//g, '')
      .replace(/\/\/[#@]\s*sourceMappingURL=.*$/gm, '');
    const minified = await minifyHtml(html, {
      collapseWhitespace: true,
      conservativeCollapse: true,
      removeComments: true,
      minifyCSS: true,
      minifyJS: true,
      processScripts: ['application/ld+json'],
      removeOptionalTags: false,
      removeEmptyAttributes: false,
      removeRedundantAttributes: false,
      keepClosingSlash: true
    });
    fs.writeFileSync(destPath, minified, 'utf8');
    return;
  }
  fs.copyFileSync(srcPath, destPath);
}

function rewriteScriptReferences(html, relative) {
  if (relative === 'index.html') {
    return html
      .replaceAll('js/clean-url.js', 'js/clean-url.min.js')
      .replaceAll('js/portfolio-gallery.js', 'js/portfolio-gallery.min.js')
      .replaceAll('js/morph-shapes.js', 'js/morph-shapes.min.js')
      .replaceAll('js/square-lens.js', 'js/square-lens.min.js')
      .replace(/\s*<script\s+src="js\/projects-data\.js"><\/script>/, '')
      ;
  }
  if (relative === 'apps/typing/index.html') {
    return html
      .replaceAll('../../js/clean-url.js', '../../js/clean-url.min.js')
      .replace(/\s*<script src="\.\/js\/academic-(?:vocabulary|practice)\.js"><\/script>/g, '')
      .replace(/\s*<script\s+src="\.\/js\/typing-(?:data|engine|charts|history|app)\.js"><\/script>/g, '')
      .replace('</body>', '  <script src="./js/typing.min.js"></script>\n</body>');
  }
  if (relative === 'apps/gpa-calculator/index.html') {
    return html
      .replaceAll('../../js/clean-url.js', '../../js/clean-url.min.js')
      .replaceAll('./js/ui.js', './js/gpa.min.js')
      .replaceAll('./js/app.bundle.js', './js/app.bundle.min.js');
  }
  if (relative === 'apps/speed-test/index.html') {
    return html
      .replaceAll('../../js/clean-url.js', '../../js/clean-url.min.js')
      .replace('./app.js', './app.min.js');
  }
  return html.replaceAll('../js/page-theme.js', '../js/page-theme.min.js')
    .replaceAll('js/page-theme.js', 'js/page-theme.min.js');
}

async function copyDirectory(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      const relativeSource = path.relative(rootDir, srcPath).replaceAll('\\', '/');
      if (relativeSource === 'assets/images/credentials' || relativeSource.startsWith('assets/images/credentials/')) continue;
      if (!excludedDirectories.has(entry.name)) await copyDirectory(srcPath, destPath);
      continue;
    }
    if (!entry.isFile() || excludedFiles.test(entry.name)) continue;
    // The local vocabulary reference PDF is not licensed for public redistribution.
    if (srcPath.includes(path.join('apps', 'typing', 'vocabulary')) && /\.pdf$/i.test(entry.name)) continue;
    // The EnglishCue source is bundled into academic-vocabulary.js with in-app attribution.
    if (entry.name === 'englishcue-vocabulary.json' && srcPath.includes(path.join('apps', 'typing', 'vocabulary', 'sources'))) continue;
    // Production scripts are built as explicit bundles below; never publish source modules.
    if (/\.(?:js|mjs)$/i.test(entry.name)) continue;
    await copyFile(srcPath, destPath);
  }
}

async function copyHtml(relative) {
  const source = path.join(rootDir, relative);
  const destination = path.join(distDir, relative);
  if (fs.existsSync(source)) await copyFile(source, destination);
}

async function main() {
  fs.rmSync(distDir, { recursive: true, force: true });
  fs.mkdirSync(distDir, { recursive: true });

  for (const file of ['index.html', '404.html', 'robots.txt', 'sitemap.xml', 'CNAME']) await copyHtml(file);
  for (const directory of ['styles', 'assets', 'legal', 'projects']) await copyDirectory(path.join(rootDir, directory), path.join(distDir, directory));
  const certificateFiles = [
    'openai-certificate.png',
    'ibm-emerging-certificate.png',
    'ibm-project-management-certificate.png',
    'claude-certificate.png',
    'google-generative-ai-certificate.png',
    'hubspot-certificate.png'
  ];
  for (const file of certificateFiles) {
    await copyFile(path.join(rootDir, 'assets/images/credentials', file), path.join(distDir, 'assets/images/credentials', file));
  }

  const sharedJs = path.join(distDir, 'js');
  fs.mkdirSync(sharedJs, { recursive: true });
  for (const name of ['clean-url', 'page-theme', 'scroll-reveal', 'morph-shapes', 'square-lens']) {
    await buildScript([path.join(rootDir, 'js', `${name}.js`)], path.join(sharedJs, `${name}.min.js`));
  }
  await buildScript([path.join(rootDir, 'js/portfolio-gallery.js')], path.join(sharedJs, 'portfolio-gallery.min.js'));
  await copyDirectory(path.join(rootDir, 'my images'), path.join(distDir, 'my images'));
  const appNames = ['typing', 'gpa-calculator', 'speed-test'];
  for (const app of appNames) {
    const sourceApp = path.join(rootDir, 'apps', app);
    for (const destination of [path.join(distDir, app), path.join(distDir, 'apps', app)]) {
      await copyDirectory(sourceApp, destination);
      await copyFile(path.join(sourceApp, 'index.html'), path.join(destination, 'index.html'));
    }
  }


  const typingEntry = ['academic-vocabulary', 'academic-practice', 'typing-data', 'typing-engine', 'typing-charts', 'typing-history', 'typing-app']
    .map((name) => `import ${JSON.stringify(path.join(rootDir, 'apps/typing/js', `${name}.js`))};`).join('\n');
  await buildScript([{ stdin: { contents: typingEntry, resolveDir: rootDir, sourcefile: 'typing-entry.js', loader: 'js' } }], path.join(distDir, 'typing/js/typing.min.js'));
  ensureDir(path.join(distDir, 'apps/typing/js/typing.min.js'));
  fs.copyFileSync(path.join(distDir, 'typing/js/typing.min.js'), path.join(distDir, 'apps/typing/js/typing.min.js'));

  await buildScript([path.join(rootDir, 'apps/gpa-calculator/js/ui.js')], path.join(distDir, 'gpa-calculator/js/gpa.min.js'), 'esm');
  ensureDir(path.join(distDir, 'apps/gpa-calculator/js/gpa.min.js'));
  fs.copyFileSync(path.join(distDir, 'gpa-calculator/js/gpa.min.js'), path.join(distDir, 'apps/gpa-calculator/js/gpa.min.js'));
  await buildScript([path.join(rootDir, 'apps/gpa-calculator/js/app.bundle.js')], path.join(distDir, 'gpa-calculator/js/app.bundle.min.js'));
  ensureDir(path.join(distDir, 'apps/gpa-calculator/js/app.bundle.min.js'));
  fs.copyFileSync(path.join(distDir, 'gpa-calculator/js/app.bundle.min.js'), path.join(distDir, 'apps/gpa-calculator/js/app.bundle.min.js'));

  // Keep the worker's established relative URL while publishing its own minified bundle.
  await buildScript([path.join(rootDir, 'apps/speed-test/app.js')], path.join(distDir, 'speed-test/app.min.js'), 'esm');
  await buildScript([path.join(rootDir, 'apps/speed-test/speedtest.worker.js')], path.join(distDir, 'speed-test/speedtest.worker.js'), 'esm');
  const speedFiles = ['app.min.js', 'speedtest.worker.js'];
  for (const name of speedFiles) {
    ensureDir(path.join(distDir, 'apps/speed-test', name));
    fs.copyFileSync(path.join(distDir, 'speed-test', name), path.join(distDir, 'apps/speed-test', name));
  }

  console.log('Production build created: bundled/minified JS, minified HTML/CSS, and no public source maps.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
