import type { ReactNode } from "react";

type FormFieldProps = {
  children: ReactNode;
  hint?: string;
  label: string;
};

export function FormField({ children, hint, label }: FormFieldProps) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint ? <small className="hint">{hint}</small> : null}
    </label>
  );
}
