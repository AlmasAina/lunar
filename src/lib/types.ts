export type SpecRow = { label: string; value: string };

export const CUSTOMIZATION_TYPES = ["select", "multiselect", "text", "textarea", "number", "color", "file"] as const;
export type CustomizationType = (typeof CUSTOMIZATION_TYPES)[number];

export type CustomizationOption = {
  id: string;
  label: string;
  type: CustomizationType;
  options: string[];
  required: boolean;
  helpText?: string;
};

export type CustomizationValues = Record<string, string | string[]>;
