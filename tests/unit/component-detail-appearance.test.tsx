import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState, type ComponentProps } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ComponentDetail } from "../../src/components/library/component-detail";
import { APPEARANCES, APPEARANCE_VALUES, type Appearance } from "../../src/components/ui/appearance";
import { findComponent } from "../../src/lib/components";

const library = vi.hoisted(() => ({ appearance: "polished" as Appearance, choose: vi.fn() }));
vi.mock("next/link", () => ({ default: ({ href, ...props }: ComponentProps<"a"> & { href: string }) => <a href={href} {...props} /> }));
vi.mock("../../src/components/library/library-shell", () => ({ useLibrary: () => ({ appearance: library.appearance, chooseAppearance: library.choose, href: (path: string) => path }) }));
vi.mock("../../src/lib/analytics-client", () => ({ captureUsage: vi.fn() }));
vi.mock("../../src/components/library/component-demo", () => ({
  ComponentDemo: function Demo({ appearance }: { appearance: Appearance }) {
    const [note, setNote] = useState("Initial edit");
    return <div data-testid="style-demo" data-appearance={appearance}><label>Demo edit<input value={note} onChange={event => setNote(event.target.value)} /></label></div>;
  },
}));

beforeEach(() => { library.appearance = "polished"; vi.spyOn(window, "scrollTo").mockImplementation(() => {}); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); library.choose.mockClear(); });

it("preserves edits in multi-style components while preview and exports follow the selection", () => {
  const component = findComponent("emberling")!;
  const { rerender } = render(<ComponentDetail component={component} source="export function Emberling() {}" />);
  const picker = screen.getByRole("combobox", { name: "Component style" });
  expect(screen.getByText("Comes in 5 styles. Try another look.")).toBeVisible();
  expect(Array.from((picker as HTMLSelectElement).options).map(option => option.textContent)).toEqual(APPEARANCES.map(item => item.label));
  fireEvent.change(screen.getByRole("textbox", { name: "Demo edit" }), { target: { value: "Keep this customization" } });

  for (const appearance of APPEARANCE_VALUES) {
    fireEvent.change(picker, { target: { value: appearance } });
    expect(library.choose).toHaveBeenLastCalledWith(appearance);
    library.appearance = appearance;
    rerender(<ComponentDetail component={component} source="export function Emberling() {}" />);
    expect(screen.getByTestId("style-demo")).toHaveAttribute("data-appearance", appearance);
    expect(screen.getByRole("textbox", { name: "Demo edit" })).toHaveValue("Keep this customization");
    expect(picker).toHaveValue(appearance);
    expect(screen.getByRole("button", { name: /Copy install command:/ }).getAttribute("aria-label")).toContain(`style=${appearance}`);
    for (const link of screen.getAllByRole("link", { name: "Download source" })) expect(link).toHaveAttribute("href", `/api/components/emberling?style=${appearance}`);
    fireEvent.click(screen.getByRole("tab", { name: "Usage" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent(`appearance="${appearance}"`);
    fireEvent.click(screen.getByRole("tab", { name: "Preview" }));
  }

  fireEvent.click(screen.getByRole("button", { name: "Reset demo" }));
  expect(screen.getByRole("textbox", { name: "Demo edit" })).toHaveValue("Initial edit");
});

it("keeps single-collection previews and downloads in the supported style", () => {
  library.appearance = "pixel";
  const component = findComponent("retro-camera")!;
  render(<ComponentDetail component={component} source="export function RetroCamera() {}" />);
  expect(screen.queryByRole("combobox", { name: "Component style" })).toBeNull();
  expect(screen.getByTestId("style-demo")).toHaveAttribute("data-appearance", "retro-os");
  expect(screen.getByRole("button", { name: /Copy install command:/ }).getAttribute("aria-label")).toContain("style=retro-os");
  for (const link of screen.getAllByRole("link", { name: "Download source" })) expect(link).toHaveAttribute("href", "/api/components/retro-camera?style=retro-os");
});
