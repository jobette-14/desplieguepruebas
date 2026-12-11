export interface FormValues {
  nombre: string;
  cedula: string;
  correo: string;
  telefono: string;
  producto: string;
  fecha: string;
  cantidad: string;
}

export type FormField = keyof FormValues;
export type FormErrors = Partial<Record<FormField, string>>;
