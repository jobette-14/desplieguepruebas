export interface Product {
  readonly id: string;
  readonly category: string;
  readonly name: string;
  readonly description: string;
  readonly customization: string;
}

export interface CreateProductInput {
  readonly category: string;
  readonly name: string;
  readonly description: string;
  readonly customization: string;
}

export type ProductFormValues = CreateProductInput;
export type ProductFormField = keyof ProductFormValues;
export type ProductFormErrors = Partial<Record<ProductFormField, string>>;
