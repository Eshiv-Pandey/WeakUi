"use client";

import type { Appearance } from "../ui/appearance";
import * as Forms from "./launch-forms-demos";

const demos = {
  label: Forms.LabelDemo,
  kbd: Forms.KbdDemo,
  form: Forms.FormDemo,
  combobox: Forms.ComboboxDemo,
  calendar: Forms.CalendarDemo,
  "date-picker": Forms.DatePickerDemo,
  "input-otp": Forms.InputOTPDemo,
  "file-upload": Forms.FileUploadDemo,
  rating: Forms.RatingDemo,
  stepper: Forms.StepperDemo,
};

export default function LaunchFormDemo({ slug, appearance }: { slug: string; appearance: Appearance }) {
  const Demo = demos[slug as keyof typeof demos];
  return Demo ? <Demo appearance={appearance} /> : null;
}
