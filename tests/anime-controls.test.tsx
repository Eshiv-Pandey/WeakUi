import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { InkSweepButton } from "../components/ui/ink-sweep-button";
import { OrigamiSwitch } from "../components/ui/origami-switch";
import { LanternCheckbox } from "../components/ui/lantern-checkbox";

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
});
