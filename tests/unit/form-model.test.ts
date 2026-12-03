import { expect, it } from "vitest";
import {
  formPayload,
  isAdvancedField,
  isFormDirty,
  validateForm,
} from "../../packages/ui-components/src/form-model";
import type { FormField } from "../../packages/ui-components/src/form-model";

const fields: FormField[] = [
  { id: "name", label: "이름", type: "text", required: true, advanced: true },
  {
    id: "state",
    label: "상태",
    type: "select",
    required: true,
    options: [
      { value: "open", label: "진행" },
      { value: "blocked", label: "제한", disabled: true },
    ],
  },
  { id: "memo", label: "메모", type: "textarea", advanced: true, maxLength: 4 },
];
it("validates required, permitted options and optional length", () => {
  expect(
    Object.keys(
      validateForm(fields, { name: " ", state: "blocked", memo: "12345" }),
    ),
  ).toEqual(["name", "state", "memo"]);
  expect(validateForm(fields, { name: "예시", state: "open" })).toEqual({});
  expect(
    validateForm(fields, { name: "예시", state: "unknown" }),
  ).toHaveProperty("state");
});
it("never hides a required field in the optional section", () => {
  expect(isAdvancedField(fields[0])).toBe(false);
  expect(isAdvancedField(fields[2])).toBe(true);
});
it("compares only schema fields and excludes extra payload properties", () => {
  const initial = { name: "예시", state: "open" };
  expect(
    isFormDirty(fields, initial, { ...initial, memo: "", other: "ignored" }),
  ).toBe(false);
  expect(isFormDirty(fields, initial, { ...initial, memo: "변경" })).toBe(true);
  expect(formPayload(fields, { ...initial, secret: "ignored" })).toEqual({
    ...initial,
    memo: "",
  });
});
