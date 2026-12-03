export type FormValues = Record<string, string>;
type BaseField = {
  id: string;
  label: string;
  required?: boolean;
  advanced?: boolean;
  description?: string;
  placeholder?: string;
  requiredMessage?: string;
};
export type FormField = BaseField &
  (
    | { type: "text" | "textarea"; maxLength?: number }
    | {
        type: "select";
        options: readonly {
          value: string;
          label: string;
          disabled?: boolean;
        }[];
      }
  );
export type FormErrors = Record<string, string>;

export function getFormValue(values: Readonly<FormValues>, id: string) {
  return Object.hasOwn(values, id) ? (values[id] ?? "") : "";
}

export function formPayload(
  fields: readonly FormField[],
  values: Readonly<FormValues>,
): FormValues {
  return Object.fromEntries(
    fields.map((field) => [field.id, getFormValue(values, field.id)]),
  );
}

export function isFormDirty(
  fields: readonly FormField[],
  initial: Readonly<FormValues>,
  draft: Readonly<FormValues>,
) {
  return fields.some(
    (field) =>
      getFormValue(initial, field.id) !== getFormValue(draft, field.id),
  );
}

// Required fields cannot be hidden behind the optional information section.
export function isAdvancedField(field: FormField) {
  return Boolean(field.advanced && !field.required);
}

export function validateForm(
  fields: readonly FormField[],
  values: Readonly<FormValues>,
): FormErrors {
  const errors: [string, string][] = [];
  for (const field of fields) {
    const value = getFormValue(values, field.id);
    if (field.required && !value.trim()) {
      errors.push([
        field.id,
        field.requiredMessage ?? field.label + " 항목을 입력해 주세요.",
      ]);
      continue;
    }
    if (field.type === "select") {
      if (
        value !== "" &&
        !field.options.some(
          (option) => option.value === value && !option.disabled,
        )
      ) {
        errors.push([field.id, field.label + " 항목을 다시 선택해 주세요."]);
      }
    } else if (
      field.maxLength !== undefined &&
      value.length > field.maxLength
    ) {
      errors.push([field.id, field.maxLength + "자 이내로 입력해 주세요."]);
    }
  }
  return Object.fromEntries(errors);
}
