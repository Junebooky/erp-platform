"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "./button";
import { Input, Select, Textarea } from "./fields";
import {
  formPayload,
  getFormValue,
  isAdvancedField,
  validateForm,
} from "./form-model";
import type { FormField, FormValues } from "./form-model";

export type SchemaFormProps = {
  label: string;
  fields: readonly FormField[];
  values: Readonly<FormValues>;
  onChange: (values: FormValues) => void;
  onSubmit: (values: FormValues) => void;
  onCancel?: () => void;
  busy?: boolean;
  submitError?: string;
  submitLabel?: string;
  focusOnMount?: boolean;
};

// The caller owns draft values and persistence. Server validation remains mandatory.
export function SchemaForm({
  label,
  fields,
  values,
  onChange,
  onSubmit,
  onCancel,
  busy = false,
  submitError,
  submitLabel = "저장하기",
  focusOnMount = false,
}: SchemaFormProps) {
  const prefix = useId();
  const form = useRef<HTMLFormElement>(null);
  const [attempted, setAttempted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [focusRequest, setFocusRequest] = useState<{ id: string } | null>(null);
  const errors = attempted ? validateForm(fields, values) : {};
  const basic = fields.filter((field) => !isAdvancedField(field));
  const advanced = fields.filter(isAdvancedField);
  useEffect(() => {
    if (focusRequest) {
      const control = document.getElementById(focusRequest.id);
      if (form.current?.contains(control)) control?.focus();
    }
  }, [focusRequest]);

  useEffect(() => {
    if (focusOnMount)
      form.current
        ?.querySelector<HTMLElement>(
          "input:not(:disabled), select:not(:disabled), textarea:not(:disabled)",
        )
        ?.focus();
  }, [focusOnMount]);

  function renderField(field: FormField) {
    const props = {
      id: prefix + "-" + field.id,
      label: field.label,
      value: getFormValue(values, field.id),
      required: field.required,
      description: field.description,
      placeholder: field.placeholder,
      error: Object.hasOwn(errors, field.id) ? errors[field.id] : undefined,
      disabled: busy,
      onChange: (
        event: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) =>
        onChange({
          ...formPayload(fields, values),
          [field.id]: event.target.value,
        }),
    };
    if (field.type === "select")
      return (
        <Select
          key={field.id}
          {...props}
          options={field.options}
          placeholder={
            field.placeholder ??
            (field.required ? "선택해 주세요" : "선택 안 함")
          }
          placeholderDisabled={Boolean(field.required)}
        />
      );
    if (field.type === "textarea")
      return (
        <Textarea
          key={field.id}
          {...props}
          rows={3}
          maxLength={field.maxLength}
        />
      );
    return (
      <Input
        key={field.id}
        {...props}
        type="text"
        maxLength={field.maxLength}
      />
    );
  }

  return (
    <form
      ref={form}
      aria-label={label}
      className="erp-schema-form"
      noValidate
      aria-busy={busy || undefined}
      onSubmit={(event) => {
        event.preventDefault();
        if (busy) return;
        setAttempted(true);
        const invalid = validateForm(fields, values);
        const first = fields.find((field) => Object.hasOwn(invalid, field.id));
        if (first) {
          if (isAdvancedField(first)) setExpanded(true);
          setFocusRequest({ id: prefix + "-" + first.id });
          return;
        }
        onSubmit(formPayload(fields, values));
      }}
    >
      {fields.some((field) => field.required) && (
        <p className="erp-form-required-note">* 필수 항목</p>
      )}
      <div className="erp-form-fields">{basic.map(renderField)}</div>
      {advanced.length > 0 && (
        <>
          <Button
            variant="text"
            className="erp-form-more"
            aria-expanded={expanded}
            aria-controls={prefix + "-advanced"}
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? "추가 정보 접기" : "추가 정보 입력"}
          </Button>
          <div id={prefix + "-advanced"} hidden={!expanded}>
            <div className="erp-form-fields">{advanced.map(renderField)}</div>
          </div>
        </>
      )}
      {submitError && (
        <p role="alert" className="erp-form-error">
          {submitError}
        </p>
      )}
      <div className="erp-form-actions">
        {onCancel && (
          <Button variant="secondary" disabled={busy} onClick={onCancel}>
            취소
          </Button>
        )}
        <Button type="submit" loading={busy}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
