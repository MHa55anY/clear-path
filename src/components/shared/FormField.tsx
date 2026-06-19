import { inputClassName, labelClassName } from "./formStyles";

interface FormFieldProps {
  label: string;
  name: string;
  required?: boolean;
  textarea?: boolean;
  type?: string;
  defaultValue?: string;
  rows?: number;
  placeholder?: string;
}

export function FormField({
  label,
  name,
  required,
  textarea,
  type = "text",
  defaultValue,
  rows = 4,
  placeholder,
}: FormFieldProps) {
  return (
    <div>
      <label htmlFor={name} className={labelClassName}>
        {label}
      </label>
      {textarea ? (
        <textarea
          id={name}
          name={name}
          required={required}
          rows={rows}
          placeholder={placeholder}
          className={inputClassName}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          required={required}
          defaultValue={defaultValue}
          placeholder={placeholder}
          className={inputClassName}
        />
      )}
    </div>
  );
}
