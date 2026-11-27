import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { InkSweepButton } from "../components/ui/ink-sweep-button";
import { OrigamiSwitch } from "../components/ui/origami-switch";
import { LanternCheckbox } from "../components/ui/lantern-checkbox";
import { CometSlider } from "../components/ui/comet-slider";
import { EclipseRadio } from "../components/ui/eclipse-radio";
import { PaperFanDisclosure } from "../components/ui/paper-fan-disclosure";

function startTransition(element: Element, propertyName: string) {
  fireEvent(element, Object.assign(new Event("transitionrun", { bubbles: true }), { propertyName }));
}

describe("illustrated native controls", () => {
  it("activates a named action from the keyboard and honors disabled", async () => {
    const onClick = vi.fn(), user = userEvent.setup();
    const { rerender } = render(<InkSweepButton onClick={onClick}>Send scene</InkSweepButton>);
    const button = screen.getByRole("button", { name: "Send scene" });
    button.focus(); await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<InkSweepButton onClick={onClick} disabled>Send scene</InkSweepButton>);
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
  it("defaults to a non-submitting button inside a form", () => {
    render(<form><InkSweepButton>Send scene</InkSweepButton></form>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("button");
  });
  it.each([OrigamiSwitch, LanternCheckbox])("supports keyboard state and native form data", async Control => {
    const user = userEvent.setup(), change = vi.fn();
    const { container } = render(<form><Control name="ready" value="yes" label="Ready to ship" onCheckedChange={change} /></form>);
    const input = screen.getByRole(Control === OrigamiSwitch ? "switch" : "checkbox", { name: "Ready to ship" });
    input.focus(); await user.keyboard(" ");
    expect(change).toHaveBeenCalledWith(true);
    expect(new FormData(container.querySelector("form")!).get("ready")).toBe("yes");
    await user.keyboard(" ");
    expect(new FormData(container.querySelector("form")!).has("ready")).toBe(false);
  });
  it.each([OrigamiSwitch, LanternCheckbox])("keeps application-controlled state and disabled behavior", Control => {
    const change = vi.fn();
    const { rerender } = render(<Control label="Ready" checked={false} onCheckedChange={change} />);
    const input = () => screen.getByRole(Control === OrigamiSwitch ? "switch" : "checkbox", { name: "Ready" });
    fireEvent.click(input());
    expect(change).toHaveBeenCalledWith(true);
    expect((input() as HTMLInputElement).checked).toBe(false);
    rerender(<Control label="Ready" checked disabled onCheckedChange={change} />);
    expect((input() as HTMLInputElement).checked).toBe(true);
    expect(input()).toBeDisabled();
  });
  it.each([OrigamiSwitch, LanternCheckbox])("retains the native reset value when its parent rerenders", async Control => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const form = (label: string) => (
      <form aria-label="Preferences">
        <Control label={label} name="focus" value="yes" defaultChecked onCheckedChange={onCheckedChange} />
        <button type="reset">Reset</button>
      </form>
    );
    const { rerender } = render(form("Focus"));
    const role = Control === OrigamiSwitch ? "switch" : "checkbox";
    const input = screen.getByRole(role, { name: "Focus" });
    await user.click(input);
    expect(input).not.toBeChecked();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    rerender(form("Focus mode"));
    expect(screen.getByRole(role, { name: "Focus mode" })).toBeChecked();
    expect(new FormData(screen.getByRole<HTMLFormElement>("form")).get("focus")).toBe("yes");
    expect(onCheckedChange.mock.calls).toEqual([[false]]);
  });
  it("restarts the paper wake only when the carriage begins moving", () => {
    const { container } = render(<OrigamiSwitch label="Focus" />);
    const carriage = container.querySelector(".origami-carriage")!;
    const wake = () => container.querySelector(".origami-flight");
    fireEvent.click(screen.getByRole("switch"));
    startTransition(carriage.firstElementChild!, "transform");
    startTransition(carriage, "opacity");
    expect(wake()).toBeNull();
    startTransition(carriage, "transform");
    const firstWake = wake();
    expect(firstWake).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch"));
    startTransition(carriage, "transform");
    expect(wake()).toBeInTheDocument();
    expect(wake()).not.toBe(firstWake);
  });
  it("arms the lantern flare when the check stroke starts drawing", () => {
    const { container } = render(<LanternCheckbox label="Draw" />);
    const tick = container.querySelector(".lantern-tick")!;
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);
    startTransition(tick, "opacity");
    expect(checkbox.closest("label")).not.toHaveAttribute("data-moving-effects");
    startTransition(tick, "stroke-dashoffset");
    expect(checkbox.closest("label")).toHaveAttribute("data-moving-effects");
  });

  it("registers the direction and release of a fractional range without taking over its form value", () => {
    const onValueChange = vi.fn();
    const { container } = render(<form><CometSlider min={-1} max={1} step={0.25} defaultValue={0.25}
      name="bias" label="Exposure" onValueChange={onValueChange} /></form>);
    const input = screen.getByRole("slider", { name: "Exposure" });
    const form = container.querySelector("form")!;
    fireEvent.keyDown(input, { key: "ArrowLeft" });
    fireEvent.input(input, { target: { value: "-0.5" } });
    expect(onValueChange).toHaveBeenCalledWith(-0.5);
    expect(new FormData(form).get("bias")).toBe("-0.5");
    expect(container.querySelector(".comet-flight")).toHaveAttribute("data-toward-start");
    fireEvent.keyUp(input, { key: "ArrowLeft" });
    expect(container.querySelector(".comet-flight")).toHaveAttribute("data-landed");
    fireEvent.animationEnd(container.querySelector(".comet-sparks")!);
    expect(container.querySelector(".comet-flight")).toBeNull();
    form.reset();
    expect(new FormData(form).get("bias")).toBe("0.25");
  });

  it("follows native radio grouping, disabled selection and form reset", async () => {
    const user = userEvent.setup();
    const { container } = render(<form><fieldset><legend>Lighting</legend>
      <EclipseRadio name="light" label="Day" value="day" defaultChecked />
      <EclipseRadio name="light" label="Night" value="night" />
      <EclipseRadio name="light" label="Dusk" value="dusk" disabled />
    </fieldset><button type="reset">Reset</button></form>);
    const form = container.querySelector("form")!;
    const night = screen.getByRole("radio", { name: "Night" });
    await user.click(night);
    await user.click(screen.getByRole("radio", { name: "Dusk" }));
    expect(screen.getByRole("radio", { name: "Day" })).not.toBeChecked();
    expect(night).toBeChecked();
    expect(new FormData(form).get("light")).toBe("night");
    startTransition(night.closest("label")!.querySelector(".eclipse-moon")!, "transform");
    expect(night.closest("label")).toHaveAttribute("data-animated");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(new FormData(form).get("light")).toBe("day");
  });

  it("opens a native disclosure from its summary and keeps nested content interactive", async () => {
    const user = userEvent.setup();
    const { container } = render(<PaperFanDisclosure label="Notes"><a href="#timing">Timing</a></PaperFanDisclosure>);
    const details = container.querySelector("details")!;
    const summary = container.querySelector("summary")!;
    await user.click(summary);
    expect(details.open).toBe(true);
    expect(screen.getByRole("link", { name: "Timing" })).toBeVisible();
    startTransition(container.querySelectorAll(".paper-fan-leaf")[4], "transform");
    expect(details).toHaveAttribute("data-animated");
    await user.click(summary);
    expect(details.open).toBe(false);
  });
});
