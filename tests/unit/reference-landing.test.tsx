import { existsSync, readFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import ScenicLanding from "../../src/app/scenic/page";

it("serves the original Blue Hour engraving and navigation without JavaScript", () => {
  const html = renderToString(<ScenicLanding />);
  expect(html).toContain('class="scenic-engraving"');
  expect(html).toContain('href="/components"');
  expect(html).not.toContain("<canvas");
  const css = readFileSync("src/styles/reference-landing.css", "utf8");
  for (const file of ["blue-hour-landscape.webp", "blue-hour-paper.webp"]) {
    expect(css).toContain("/art/footer/" + file);
    expect(existsSync("public/art/footer/" + file)).toBe(true);
  }
});
