import React from "react";

interface FormInputProps {
  label: string;
  name: string;
  value: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  required?: boolean;
  readOnly?: boolean;
  style?: React.CSSProperties;
}

const FormInput: React.FC<FormInputProps> = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  readOnly = false,
  style,
}) => {
  return (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        type={type}
        required={required}
        readOnly={readOnly}
        style={style}
        className={`form-input ${readOnly ? "readonly" : ""}`}
      />
    </div>
  );
};

export default FormInput;
