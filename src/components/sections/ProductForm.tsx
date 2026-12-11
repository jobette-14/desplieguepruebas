import { useState } from 'react';
import type { ChangeEvent, FocusEvent, FormEvent } from 'react';
import { describeProductsError } from '../../services/products';
import type {
  CreateProductInput,
  ProductFormErrors,
  ProductFormField,
  ProductFormValues,
} from '../../types/product';
import { Icon } from '../ui/Icon';

const EMPTY_PRODUCT_FORM: ProductFormValues = {
  category: '',
  name: '',
  description: '',
  customization: '',
};

const PRODUCT_FORM_FIELDS: readonly ProductFormField[] = [
  'category',
  'name',
  'description',
  'customization',
];

const ALL_TOUCHED: Record<ProductFormField, boolean> = {
  category: true,
  name: true,
  description: true,
  customization: true,
};

const CATEGORY_PATTERN = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{3,40}$/;
const NAME_PATTERN = /^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ ]{3,80}$/;

function isProductFormField(value: string): value is ProductFormField {
  return PRODUCT_FORM_FIELDS.some((field) => field === value);
}

function validateProductForm(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {};

  if (!values.category.trim()) {
    errors.category = 'La categoría es obligatoria.';
  } else if (!CATEGORY_PATTERN.test(values.category.trim())) {
    errors.category = 'Usa solo letras y espacios, entre 3 y 40 caracteres.';
  }

  if (!values.name.trim()) {
    errors.name = 'El nombre del producto es obligatorio.';
  } else if (!NAME_PATTERN.test(values.name.trim())) {
    errors.name =
      'Usa letras, números y espacios, entre 3 y 80 caracteres.';
  }

  const description = values.description.trim();

  if (!description) {
    errors.description = 'La descripción es obligatoria.';
  } else if (description.length < 5 || description.length > 200) {
    errors.description = 'La descripción debe tener entre 5 y 200 caracteres.';
  }

  const customization = values.customization.trim();

  if (!customization) {
    errors.customization = 'La personalización es obligatoria.';
  } else if (customization.length < 3 || customization.length > 200) {
    errors.customization =
      'La personalización debe tener entre 3 y 200 caracteres.';
  }

  return errors;
}

type TouchedFields = Partial<Record<ProductFormField, boolean>>;

interface ProductFormStatus {
  type: 'exito' | 'error';
  message: string;
}

interface ProductFormProps {
  onCreate: (input: CreateProductInput) => Promise<void>;
}

export function ProductForm({ onCreate }: ProductFormProps) {
  const [values, setValues] = useState<ProductFormValues>(EMPTY_PRODUCT_FORM);
  const [errors, setErrors] = useState<ProductFormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<ProductFormStatus | null>(null);

  const validationErrors = validateProductForm(values);
  const hasErrors = Object.keys(validationErrors).length > 0;

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const field = event.target.name;

    if (!isProductFormField(field)) {
      return;
    }

    const nextValues: ProductFormValues = {
      ...values,
      [field]: event.target.value,
    };

    setValues(nextValues);
    setErrors(validateProductForm(nextValues));
    setStatus(null);
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>): void {
    const { name } = event.target;

    if (!isProductFormField(name)) {
      return;
    }

    setErrors(validateProductForm(values));
    setTouched((current) => ({ ...current, [name]: true }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    const nextErrors = validateProductForm(values);
    setErrors(nextErrors);
    setTouched(ALL_TOUCHED);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const productName = values.name.trim();
    const product: CreateProductInput = {
      category: values.category.trim(),
      name: productName,
      description: values.description.trim(),
      customization: values.customization.trim(),
    };

    setSaving(true);
    setStatus(null);

    try {
      await onCreate(product);

      setValues({ ...EMPTY_PRODUCT_FORM });
      setErrors({});
      setTouched({});
      setStatus({
        type: 'exito',
        message: `"${productName}" se agregó al catálogo.`,
      });
    } catch (submitError) {
      setStatus({
        type: 'error',
        message: describeProductsError(
          submitError,
          'No se pudo registrar el producto. Inténtalo de nuevo.',
        ),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      className="catalogo__registro"
      aria-labelledby="registro-producto-titulo"
    >
      <h3
        className="catalogo__registro-titulo"
        id="registro-producto-titulo"
      >
        <Icon name="agregar" size="sm" color="rosa" />
        <span>Registrar un producto</span>
      </h3>

      <p className="catalogo__registro-texto">
        Agrega un nuevo producto y aparecerá en el catálogo al instante.
      </p>

      <form
        className="formulario formulario--producto"
        onSubmit={handleSubmit}
        aria-busy={saving}
        noValidate
      >
        <div className="formulario__grupo">
          <label htmlFor="producto-categoria">
            <Icon
              name="productos"
              size="sm"
              strokeWidth="fino"
              color="marron"
            />
            <span>Categoría:</span>
          </label>

          <input
            type="text"
            id="producto-categoria"
            name="category"
            placeholder="Ej. Bizcochos"
            maxLength={40}
            value={values.category}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={
              touched.category && errors.category ? true : undefined
            }
            aria-describedby={
              touched.category && errors.category
                ? 'producto-categoria-error'
                : undefined
            }
            required
          />

          {touched.category && errors.category && (
            <p className="formulario__error" id="producto-categoria-error">
              {errors.category}
            </p>
          )}
        </div>

        <div className="formulario__grupo">
          <label htmlFor="producto-nombre">
            <Icon name="paquete" size="sm" strokeWidth="fino" color="marron" />
            <span>Nombre:</span>
          </label>

          <input
            type="text"
            id="producto-nombre"
            name="name"
            placeholder="Ej. Tarta de frutas"
            maxLength={80}
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={touched.name && errors.name ? true : undefined}
            aria-describedby={
              touched.name && errors.name ? 'producto-nombre-error' : undefined
            }
            required
          />

          {touched.name && errors.name && (
            <p className="formulario__error" id="producto-nombre-error">
              {errors.name}
            </p>
          )}
        </div>

        <div className="formulario__grupo formulario__grupo--ancho">
          <label htmlFor="producto-descripcion">
            <Icon name="pedido" size="sm" strokeWidth="fino" color="marron" />
            <span>Descripción:</span>
          </label>

          <input
            type="text"
            id="producto-descripcion"
            name="description"
            placeholder="Describe el producto brevemente."
            maxLength={200}
            value={values.description}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={
              touched.description && errors.description ? true : undefined
            }
            aria-describedby={
              touched.description && errors.description
                ? 'producto-descripcion-error'
                : undefined
            }
            required
          />

          {touched.description && errors.description && (
            <p className="formulario__error" id="producto-descripcion-error">
              {errors.description}
            </p>
          )}
        </div>

        <div className="formulario__grupo formulario__grupo--ancho">
          <label htmlFor="producto-personalizacion">
            <Icon name="corazon" size="sm" strokeWidth="fino" color="marron" />
            <span>Personalización:</span>
          </label>

          <input
            type="text"
            id="producto-personalizacion"
            name="customization"
            placeholder="Ej. Selección de frutas y tamaño."
            maxLength={200}
            value={values.customization}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={
              touched.customization && errors.customization ? true : undefined
            }
            aria-describedby={
              touched.customization && errors.customization
                ? 'producto-personalizacion-error'
                : undefined
            }
            required
          />

          {touched.customization && errors.customization && (
            <p className="formulario__error" id="producto-personalizacion-error">
              {errors.customization}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="formulario__boton"
          disabled={saving || hasErrors}
        >
          {saving ? 'Guardando…' : 'Registrar producto'}
        </button>

        {hasErrors && !saving && status === null && (
          <p className="formulario__estado" role="status">
            Completa correctamente todos los campos para habilitar el registro.
          </p>
        )}

        {status && (
          <p
            className={`formulario__estado formulario__estado--${status.type}`}
            role={status.type === 'error' ? 'alert' : 'status'}
          >
            {status.message}
          </p>
        )}
      </form>
    </section>
  );
}
