import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { fireEvent, render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { BlockThumbnail } from "../../src/components/library/block-thumbnail";
import { blocks } from "../../src/lib/blocks";

it("shows useful loading and failed-image states and resets them when the block changes", () => {
  const hero = blocks.find(block => block.slug === "playground-hero")!;
  const bento = blocks.find(block => block.slug === "wildseed-bento")!;
  const { container, rerender } = render(<BlockThumbnail block={hero} eager />);
  expect(container.firstElementChild).toHaveAttribute("data-preview-state", "loading");
  expect(container).toHaveTextContent(hero.title);
  expect(container.querySelector("img")).toHaveAttribute("loading", "eager");
  fireEvent.load(container.querySelector("img")!);
  expect(container.firstElementChild).toHaveAttribute("data-preview-state", "ready");
  expect(container.querySelector(".block-thumbnail-placeholder")).toBeNull();

  rerender(<BlockThumbnail block={bento} />);
  expect(container.firstElementChild).toHaveAttribute("data-preview-state", "loading");
  expect(container).toHaveTextContent(bento.title);
  fireEvent.error(container.querySelector("img")!);
  expect(container.firstElementChild).toHaveAttribute("data-preview-state", "error");
  expect(container).toHaveTextContent("Preview unavailable. Open the block to try it.");
});

it("uses existing populated local captures for every image-based block thumbnail", () => {
  const markup = renderToStaticMarkup(<>{blocks.map(block => <BlockThumbnail key={block.slug} block={block} />)}</>);
  const document = new DOMParser().parseFromString(markup, "text/html");
  const images = [...document.querySelectorAll<HTMLImageElement>(".block-scene-thumbnail img")];
  expect(images.length).toBeGreaterThan(30);
  expect(images.map(image => image.getAttribute("src"))).toEqual(expect.arrayContaining(["/blocks/spindle-studio.webp", "/blocks/maren-portfolio.webp", "/blocks/maren-testimonials.webp", "/blocks/liquid-shader-navbar.webp", "/blocks/weakui-footer.webp"]));
  for (const img of images) {
    const source = img.getAttribute("src")!;
    expect(source).toMatch(/^\/blocks\/[a-z0-9-]+\.webp$/);
    const file = path.join(process.cwd(), "public", source);
    expect(existsSync(file), source).toBe(true);
    expect(statSync(file).size, source).toBeGreaterThan(10_000);
  }
});
