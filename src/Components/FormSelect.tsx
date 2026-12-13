import { forwardRef, useId, type SelectHTMLAttributes } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  icon: LucideIcon;
  label: string;
  options: SelectOption[];
  error?: string;
}

const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(
  ({ icon: Icon, label, options, error, id, className, ...rest }, ref) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;

    return (
      <div>
        <label htmlFor={selectId} className="sr-only">
          {label}
        </label>
        <div className="relative">
          <Icon
            size={20}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <select
            ref={ref}
            id={selectId}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${selectId}-error` : undefined}
            className={`w-full appearance-none rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-10 text-slate-800 focus:outline-none focus:bg-blue-50 focus:border-blue-200 ${
              className ?? ""
            }`}
            {...rest}
          >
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
          <ChevronDown
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>
        {error ? (
          <p
            id={`${selectId}-error`}
            role="alert"
            className="mt-1.5 pl-1 text-xs font-medium text-red-600"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);

FormSelect.displayName = "FormSelect";

export default FormSelect;
