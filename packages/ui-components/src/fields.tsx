"use client";

import { useId } from "react";
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type FieldInfo = {
  label: string;
  error?: string;
  description?: string;
};

function Field({
  id,
  label,
  error,
  description,
  children,
  required,
}: FieldInfo & { id: string; children: ReactNode; required?: boolean }) {
  return (
    <div className="erp-field">
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="erp-required" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      {children}
      {description && <p id={id + "-hint"}>{description}</p>}
      {error && (
        <p id={id + "-error"} className="erp-field-error">
          {error}
        </p>
      )}
    </div>
  );
}

function describedBy(id: string, info: FieldInfo, existing?: string) {
  return (
    [existing, info.description && id + "-hint", info.error && id + "-error"]
      .filter(Boolean)
      .join(" ") || undefined
  );
}

export function Input({
  label,
  error,
  description,
  id,
  className = "",
  ...props
}: FieldInfo & InputHTMLAttributes<HTMLInputElement>) {
  const generated = useId();
  const key = id ?? generated;
  return (
    <Field
      id={key}
      label={label}
      error={error}
      description={description}
      required={props.required}
    >
      <input
        {...props}
        id={key}
        className={`erp-control ${className}`}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={describedBy(
          key,
          { label, error, description },
          props["aria-describedby"],
        )}
      />
    </Field>
  );
}

export function Textarea({
  label,
  error,
  description,
  id,
  className = "",
  ...props
}: FieldInfo & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const generated = useId();
  const key = id ?? generated;
  return (
    <Field
      id={key}
      label={label}
      error={error}
      description={description}
      required={props.required}
    >
      <textarea
        {...props}
        id={key}
        className={`erp-control erp-textarea ${className}`}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={describedBy(
          key,
          { label, error, description },
          props["aria-describedby"],
        )}
      />
    </Field>
  );
}

export function Select({
  label,
  error,
  description,
  id,
  className = "",
  options,
  placeholder,
  placeholderDisabled = true,
  ...props
}: FieldInfo &
  SelectHTMLAttributes<HTMLSelectElement> & {
    options: readonly { value: string; label: string; disabled?: boolean }[];
    placeholder?: string;
    placeholderDisabled?: boolean;
  }) {
  const generated = useId();
  const key = id ?? generated;
  return (
    <Field
      id={key}
      label={label}
      error={error}
      description={description}
      required={props.required}
    >
      <select
        {...props}
        id={key}
        className={`erp-control ${className}`}
        aria-invalid={error ? true : props["aria-invalid"]}
        aria-describedby={describedBy(
          key,
          { label, error, description },
          props["aria-describedby"],
        )}
      >
        {placeholder && (
          <option value="" disabled={placeholderDisabled}>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

type ChoiceProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
};
export function Checkbox({ label, ...props }: ChoiceProps) {
  return (
    <label className="erp-choice">
      <input {...props} type="checkbox" />
      <span>{label}</span>
    </label>
  );
}
export function Radio({ label, ...props }: ChoiceProps) {
  return (
    <label className="erp-choice">
      <input {...props} type="radio" />
      <span>{label}</span>
    </label>
  );
}
export function Switch({
  label,
  checked,
  onCheckedChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      className="erp-switch"
      onClick={() => onCheckedChange(!checked)}
    >
      <span className="erp-switch-track" aria-hidden="true">
        <span />
      </span>
      <span>{label}</span>
    </button>
  );
}
