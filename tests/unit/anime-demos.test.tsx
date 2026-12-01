import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import AnimeDemos from "../../src/components/library/anime-demos";

it("applies Disabled to every sample while preserving the independent checklist values", async () => {
  const user = userEvent.setup();
  render(<AnimeDemos slug="lantern-checkbox" appearance="polished" />);
  const sketch = screen.getByRole("checkbox", { name: "Sketch the scene" });
  const polish = screen.getByRole("checkbox", { name: "Polish the motion" });
  const ship = screen.getByRole("checkbox", { name: "Ship the idea" });
  const disabled = screen.getByRole("checkbox", { name: "Disabled" });

  await user.click(screen.getByRole("checkbox", { name: "First item checked" }));
  expect(sketch).toBeChecked();
  await user.click(polish);
  await user.click(disabled);
  for (const item of [sketch, polish, ship]) expect(item).toBeDisabled();
  await user.click(ship);
  await user.click(disabled);
  expect(sketch).toBeChecked();
  expect(polish).not.toBeChecked();
  expect(ship).not.toBeChecked();
});

it("keeps a named action and announces each completed send in the same live region", async () => {
  const user = userEvent.setup();
  render(<AnimeDemos slug="ink-sweep-button" appearance="polished" />);
  const status = screen.getByRole("status");
  expect(status).toBeEmptyDOMElement();
  await user.clear(screen.getByRole("textbox", { name: "Label" }));
  const send = screen.getByRole("button", { name: "Send message" });
  await user.click(send);
  expect(status).toHaveTextContent("Message sent.");
  await user.click(send);
  expect(status).toHaveTextContent("Message sent (2).");
});
