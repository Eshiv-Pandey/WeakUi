import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PixelPets, type PixelPetKind } from "../../src/components/ui/pixel-pets";

afterEach(() => { vi.useRealTimers(); });

describe("PixelPets", () => {
  it("lets keyboard users pet each character without submitting the containing form", async () => {
    const user = userEvent.setup();
    const onPet = vi.fn();
    const onSubmit = vi.fn();
    render(<form onSubmit={event => { event.preventDefault(); onSubmit(); }}><PixelPets onPet={onPet} /></form>);

    const buttons = screen.getAllByRole("button");
    expect(buttons.map(button => button.getAttribute("type"))).toEqual(["button", "button", "button"]);
    for (const [index, name] of ["Miso", "Wick", "Bud"].entries()) {
      await user.tab();
      expect(buttons[index]).toHaveFocus();
      expect(buttons[index]).toHaveAccessibleName(`Pet ${name}`);
      await user.keyboard(index === 1 ? " " : "{Enter}");
    }
    expect(onPet.mock.calls).toEqual([["miso"], ["wick"], ["bud"]]);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("allows overlapping reactions and returns each pet to rest", () => {
    vi.useFakeTimers();
    render(<PixelPets pets={["pip", "luma", "ripple"]} />);
    const [pip, luma, ripple] = screen.getAllByRole("button");
    fireEvent.click(pip);
    expect(pip).toHaveAttribute("data-reacting", "true");
    expect(luma).not.toHaveAttribute("data-reacting", "true");
    fireEvent.click(luma);
    expect(pip).toHaveAttribute("data-reacting", "true");
    expect(luma).toHaveAttribute("data-reacting", "true");
    expect(ripple).not.toHaveAttribute("data-reacting", "true");
    act(() => vi.advanceTimersByTime(3000));
    expect(pip).not.toHaveAttribute("data-reacting", "true");
    expect(luma).not.toHaveAttribute("data-reacting", "true");
  });

  it("extends the reaction for a repeat pet without extending its neighbor's", () => {
    vi.useFakeTimers();
    render(<PixelPets pets={["miso", "wick"]} />);
    const [miso, wick] = screen.getAllByRole("button");
    fireEvent.click(miso);
    fireEvent.click(wick);
    act(() => vi.advanceTimersByTime(600));
    fireEvent.click(miso);
    act(() => vi.advanceTimersByTime(400));
    expect(miso).toHaveAttribute("data-reacting", "true");
    expect(wick).not.toHaveAttribute("data-reacting", "true");
    act(() => vi.advanceTimersByTime(600));
    expect(miso).not.toHaveAttribute("data-reacting", "true");
  });

  it("keeps the portable sprite size finite and within the documented range", () => {
    const view = render(<PixelPets />);
    const size = () => screen.getByRole("group", { name: "Pixel pets" }).style.getPropertyValue("--pet-size");
    expect(size()).toBe("48px");
    for (const [value, pixels] of [[64, 64], [20, 24], [300, 256], [NaN, 48]]) {
      view.rerender(<PixelPets size={value} />);
      expect(size()).toBe(`${pixels}px`);
    }
  });

  it("renders the requested order and clears a removed character's reaction", () => {
    vi.useFakeTimers();
    const requested = ["ripple", "missing", "pip", "ripple"] as PixelPetKind[];
    const view = render(<PixelPets pets={requested} />);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    const [ripple, pip] = screen.getAllByRole("button");
    expect(ripple).toHaveAccessibleName("Pet Ripple");
    expect(pip).toHaveAccessibleName("Pet Pip");
    fireEvent.click(ripple);
    view.rerender(<PixelPets pets={["pip"]} />);
    expect(screen.getAllByRole("button")).toEqual([pip]);
    view.rerender(<PixelPets pets={["pip", "ripple"]} />);
    expect(screen.getByRole("button", { name: "Pet Ripple" })).not.toHaveAttribute("data-reacting", "true");
    view.rerender(<PixelPets pets={[]} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps static pets interactive and clears pending feedback on unmount", () => {
    vi.useFakeTimers();
    const onPet = vi.fn();
    const view = render(<PixelPets animated={false} pets={["luma"]} onPet={onPet} />);
    const button = screen.getByRole("button", { name: "Pet Luma" });
    fireEvent.click(button);
    expect(onPet).toHaveBeenCalledWith("luma");
    expect(button).toHaveAttribute("data-reacting", "true");
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
  it("cycles expressions on activation and returns to the supplied resting mood", () => {
    vi.useFakeTimers();
    const change = vi.fn();
    render(<PixelPets pets={["miso"]} expression="thinking" animated={false} onExpressionChange={change} />);
    const pet = screen.getByRole("button", { name: "Pet Miso" });
    expect(pet).toHaveAttribute("data-expression", "thinking");
    for (const expression of ["happy", "thinking", "angry", "sleeping", "idle"]) {
      fireEvent.click(pet);
      expect(pet).toHaveAttribute("data-expression", expression);
      expect(change).toHaveBeenLastCalledWith("miso", expression);
    }
    act(() => vi.advanceTimersByTime(900));
    expect(pet).toHaveAttribute("data-expression", "thinking");
  });

  it("offers all six pets as individually named buttons with distinct idle and greeting artwork", () => {
    const pets = ["miso", "wick", "bud", "pip", "luma", "ripple"] as const;
    render(<PixelPets pets={pets} animated={false} />);
    const artwork = new Set<string>();
    for (const pet of pets) {
      const name = pet[0].toUpperCase() + pet.slice(1);
      const button = screen.getByRole("button", { name: `Pet ${name}` });
      const sprite = button.querySelector("svg")!;
      expect(sprite).toHaveAttribute("aria-hidden", "true");
      const idle = sprite.querySelector(".pixel-pet-frame--idle")!;
      const greeting = sprite.querySelector(".pixel-pet-frame--react")!;
      expect(idle.querySelector("path")).not.toBeNull();
      expect(greeting.querySelector("path")).not.toBeNull();
      expect(idle.innerHTML).not.toBe(greeting.innerHTML);
      artwork.add(idle.innerHTML);
    }
    expect(artwork.size).toBe(pets.length);
  });
});
