import { copyFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { require as loadTypeScript } from "tsx/cjs/api";

const { APPEARANCES } = loadTypeScript("../../../src/components/ui/appearance", import.meta.url);
const { isComingSoonComponent } = loadTypeScript("../../../src/lib/component-categories", import.meta.url);
const { components } = loadTypeScript("../../../src/lib/components", import.meta.url);
const { collectComponentSource } = loadTypeScript("../../../src/lib/source-bundle", import.meta.url);
const { relocateSource } = loadTypeScript("../../../src/lib/source-imports", import.meta.url);

const packageRoot = fileURLToPath(new URL("../", import.meta.url));
const repository = path.resolve(packageRoot, "../..");
const lf = text => text.replaceAll("\r\n", "\n");

async function generate() {
  // The site's public ZIP collector resolves approved component folders from cwd.
  process.chdir(repository);
  const entries = [];
  for (const component of components.filter(component => !isComingSoonComponent(component))) {
    const appearance = component.collection ?? "polished";
    const { files, dependencies, devDependencies } = await collectComponentSource(component, appearance);
    const example = `examples/${component.slug}.tsx`;
    const sourceText = file => lf(Buffer.from(files[file]).toString("utf8"));
    entries.push({
      slug: component.slug, name: component.name, title: component.displayName ?? component.name,
      category: component.category, description: component.description, keywords: [...(component.keywords ?? [])],
      props: component.props, dependencies, devDependencies, appearance,
      file: component.file, source: sourceText(component.file),
      example, usage: relocateSource(sourceText("Example.tsx"), "Example.tsx", example),
      ...(component.licenseNote ? { licenseNote: component.licenseNote } : {}),
    });
  }
  const registry = {
    format: 1,
    themes: APPEARANCES.map(({ value, label, description }) => ({ value, label, description })),
    components: entries,
  };
  const output = path.join(packageRoot, "registry.json");
  const temp = `${output}.${process.pid}.tmp`;
  await writeFile(temp, JSON.stringify(registry, null, 2) + "\n", "utf8");
  await rename(temp, output);
  for (const notice of ["LICENSE", "THIRD_PARTY_NOTICES.md"]) {
    const source = notice === "THIRD_PARTY_NOTICES.md" ? path.join(repository, "docs", notice) : path.join(repository, notice);
    await copyFile(source, path.join(packageRoot, notice));
  }
  console.log(`Generated registry.json with ${entries.length} components and ${registry.themes.length} appearances.`);
}

generate().catch(error => { console.error(error); process.exitCode = 1; });
