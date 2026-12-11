import { useState } from 'react';
import type { ChangeEvent, FocusEvent, FormEvent } from 'react';
import { Icon } from '../ui/Icon';
import { Modal } from '../ui/Modal';
import { SectionTitle } from '../ui/SectionTitle';
import type { FormErrors, FormField, FormValues } from '../../types/order';

const EMPTY_FORM: FormValues = {
  nombre: '',
  cedula: '',
  correo: '',
  telefono: '',
  producto: '',
  fecha: '',
  cantidad: '',
};

const FORM_FIELDS: readonly FormField[] = [
  'nombre',
  'cedula',
  'correo',
  'telefono',
  'producto',
  'fecha',
  'cantidad',
];

const ALL_TOUCHED: Record<FormField, boolean> = {
  nombre: true,
  cedula: true,
  correo: true,
  telefono: true,
  producto: true,
  fecha: true,
  cantidad: true,
};

const NAME_PATTERN = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{3,50}$/;
const PRODUCT_PATTERN = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{3,40}$/;
const ID_PATTERN = /^\d{3}-\d{7}-\d{1}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^(809|829|849)-\d{3}-\d{4}$/;

function getToday(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function isFormField(value: string): value is FormField {
  return FORM_FIELDS.some((field) => field === value);
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const today = getToday();

  if (!values.nombre.trim()) {
    errors.nombre = 'El nombre es obligatorio.';
  } else if (!NAME_PATTERN.test(values.nombre.trim())) {
    errors.nombre = 'Usa solo letras y espacios, entre 3 y 50 caracteres.';
  }

  if (!values.cedula.trim()) {
    errors.cedula = 'La cédula es obligatoria.';
  } else if (!ID_PATTERN.test(values.cedula.trim())) {
    errors.cedula = 'Usa el formato 000-0000000-0.';
  }

  if (!values.correo.trim()) {
    errors.correo = 'El correo es obligatorio.';
  } else if (!EMAIL_PATTERN.test(values.correo.trim())) {
    errors.correo =
      'Introduce un correo válido, por ejemplo nombre@dominio.com.';
  }

  if (!values.telefono.trim()) {
    errors.telefono = 'El teléfono es obligatorio.';
  } else if (!PHONE_PATTERN.test(values.telefono.trim())) {
    errors.telefono =
      'Usa el formato 809-555-1234, 829-555-1234 o 849-555-1234.';
  }

  if (!values.producto.trim()) {
    errors.producto = 'El producto es obligatorio.';
  } else if (!PRODUCT_PATTERN.test(values.producto.trim())) {
    errors.producto = 'Usa solo letras y espacios, entre 3 y 40 caracteres.';
  }

  if (!values.fecha) {
    errors.fecha = 'La fecha de entrega es obligatoria.';
  } else if (values.fecha < today) {
    errors.fecha = 'La fecha no puede ser anterior a hoy.';
  }

  if (!values.cantidad.trim()) {
    errors.cantidad = 'La cantidad es obligatoria.';
  } else {
    const quantity = Number(values.cantidad);

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      errors.cantidad = 'La cantidad debe ser un número entero entre 1 y 20.';
    }
  }

  return errors;
}

type TouchedFields = Partial<Record<FormField, boolean>>;

function formatDate(value: string): string {
  const [year, month, day] = value.split('-');

  if (!year || !month || !day) {
    return value;
  }

  return `${day}/${month}/${year}`;
}

export function OrderForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [successOpen, setSuccessOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<FormValues | null>(null);

  const today = getToday();
  const validationErrors = validateForm(values);
  const hasErrors = Object.keys(validationErrors).length > 0;

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const field = event.target.name;

    if (!isFormField(field)) {
      return;
    }

    const nextValues: FormValues = {
      ...values,
      [field]: event.target.value,
    };

    setValues(nextValues);
    setErrors(validateForm(nextValues));
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>): void {
    const { name } = event.target;

    if (!isFormField(name)) {
      return;
    }

    setErrors(validateForm(values));
    setTouched((current) => ({ ...current, [name]: true }));
  }

  function closeSuccessModal(): void {
    setSuccessOpen(false);

    requestAnimationFrame(() => {
      document.getElementById('nombre')?.focus();
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const nextErrors = validateForm(values);
    setErrors(nextErrors);
    setTouched(ALL_TOUCHED);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLastOrder(values);
    setValues({ ...EMPTY_FORM });
    setErrors({});
    setTouched({});
    setSuccessOpen(true);
  }

  return (
    <section className="seccion" id="formulario">
      <SectionTitle icon="pedido">Solicitar un pedido</SectionTitle>

      <p className="seccion__texto">
        Completa los siguientes datos para solicitar tus productos.
      </p>

      <form className="formulario" onSubmit={handleSubmit} noValidate>
        <div className="formulario__grupo">
          <label htmlFor="nombre">
            <Icon
              name="usuario"
              size="sm"
              strokeWidth="fino"
              color="marron"
            />
            <span>Nombre completo:</span>
          </label>

          <input
            type="text"
            id="nombre"
            name="nombre"
            pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{3,50}"
            title="Escribe tu nombre completo."
            placeholder="Ej. María Pérez"
            autoComplete="name"
            value={values.nombre}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={
              touched.nombre && errors.nombre ? true : undefined
            }
            aria-describedby={
              touched.nombre && errors.nombre ? 'nombre-error' : undefined
            }
            required
          />

          {touched.nombre && errors.nombre && (
            <p className="formulario__error" id="nombre-error">
              {errors.nombre}
            </p>
          )}
        </div>

        <div className="formulario__grupo">
          <label htmlFor="cedula">
            <Icon name="cedula" size="sm" strokeWidth="fino" color="marron" />
            <span>Cédula:</span>
          </label>

          <input
            type="text"
            id="cedula"
            name="cedula"
            pattern="[0-9]{3}-[0-9]{7}-[0-9]{1}"
            title="Escribe tu cédula con el formato 000-0000000-0."
            placeholder="000-0000000-0"
            value={values.cedula}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={
              touched.cedula && errors.cedula ? true : undefined
            }
            aria-describedby={
              touched.cedula && errors.cedula ? 'cedula-error' : undefined
            }
            required
          />

          {touched.cedula && errors.cedula && (
            <p className="formulario__error" id="cedula-error">
              {errors.cedula}
            </p>
          )}
        </div>

        <div className="formulario__grupo">
          <label htmlFor="correo">
            <Icon name="correo" size="sm" strokeWidth="fino" color="marron" />
            <span>Correo electrónico:</span>
          </label>

          <input
            type="email"
            id="correo"
            name="correo"
            title="Introduce un correo electrónico válido."
            placeholder="ejemplo@correo.com"
            autoComplete="email"
            value={values.correo}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={
              touched.correo && errors.correo ? true : undefined
            }
            aria-describedby={
              touched.correo && errors.correo ? 'correo-error' : undefined
            }
            required
          />

          {touched.correo && errors.correo && (
            <p className="formulario__error" id="correo-error">
              {errors.correo}
            </p>
          )}
        </div>

        <div className="formulario__grupo">
          <label htmlFor="telefono">
            <Icon
              name="telefono"
              size="sm"
              strokeWidth="fino"
              color="marron"
            />
            <span>Teléfono:</span>
          </label>

          <input
            type="tel"
            id="telefono"
            name="telefono"
            pattern="(809|829|849)-[0-9]{3}-[0-9]{4}"
            title="Utiliza el formato 809-555-1234, 829-555-1234 o 849-555-1234."
            placeholder="809-555-1234"
            autoComplete="tel"
            value={values.telefono}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={
              touched.telefono && errors.telefono ? true : undefined
            }
            aria-describedby={
              touched.telefono && errors.telefono
                ? 'telefono-error'
                : undefined
            }
            required
          />

          {touched.telefono && errors.telefono && (
            <p className="formulario__error" id="telefono-error">
              {errors.telefono}
            </p>
          )}
        </div>

        <div className="formulario__grupo">
          <label htmlFor="producto">
            <Icon name="paquete" size="sm" strokeWidth="fino" color="marron" />
            <span>Tipo de producto:</span>
          </label>

          <input
            type="text"
            id="producto"
            name="producto"
            pattern="[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{3,40}"
            title="Escribe el nombre del producto utilizando letras."
            placeholder="Ej. Bizcocho"
            value={values.producto}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={
              touched.producto && errors.producto ? true : undefined
            }
            aria-describedby={
              touched.producto && errors.producto
                ? 'producto-error'
                : undefined
            }
            required
          />

          {touched.producto && errors.producto && (
            <p className="formulario__error" id="producto-error">
              {errors.producto}
            </p>
          )}
        </div>

        <div className="formulario__grupo">
          <label htmlFor="fecha">
            <Icon
              name="calendario"
              size="sm"
              strokeWidth="fino"
              color="marron"
            />
            <span>Fecha de entrega:</span>
          </label>

          <input
            type="date"
            id="fecha"
            name="fecha"
            min={today}
            value={values.fecha}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={touched.fecha && errors.fecha ? true : undefined}
            aria-describedby={
              touched.fecha && errors.fecha ? 'fecha-error' : undefined
            }
            required
          />

          {touched.fecha && errors.fecha && (
            <p className="formulario__error" id="fecha-error">
              {errors.fecha}
            </p>
          )}
        </div>

        <div className="formulario__grupo">
          <label htmlFor="cantidad">
            <Icon
              name="cantidad"
              size="sm"
              strokeWidth="fino"
              color="marron"
            />
            <span>Cantidad:</span>
          </label>

          <input
            type="number"
            id="cantidad"
            name="cantidad"
            min={1}
            max={20}
            step={1}
            placeholder="Ej. 2"
            title="Selecciona una cantidad entre 1 y 20."
            value={values.cantidad}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={
              touched.cantidad && errors.cantidad ? true : undefined
            }
            aria-describedby={
              touched.cantidad && errors.cantidad
                ? 'cantidad-error'
                : undefined
            }
            required
          />

          {touched.cantidad && errors.cantidad && (
            <p className="formulario__error" id="cantidad-error">
              {errors.cantidad}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="formulario__boton"
          disabled={hasErrors}
          aria-describedby={hasErrors ? 'formulario-estado' : undefined}
        >
          Enviar solicitud
        </button>

        {hasErrors && (
          <p className="formulario__estado" id="formulario-estado" role="status">
            Completa correctamente todos los campos para habilitar el envío.
          </p>
        )}
      </form>

      {successOpen ? (
        <Modal
          open={successOpen}
          titleId="confirmacion-pedido"
          descriptionId="confirmacion-descripcion"
          onClose={closeSuccessModal}
        >
          <h2 className="modal__titulo" id="confirmacion-pedido">
            <Icon name="corazon" variant="relleno" size="md" color="rosa" />
            <span>¡Solicitud enviada!</span>
          </h2>

          <p className="modal__texto" id="confirmacion-descripcion">
            Gracias por tu pedido. Te contactaremos para confirmar los detalles
            de la entrega.
          </p>

          {lastOrder ? (
            <div className="modal__resumen">
              <dl>
                <dt>Cliente</dt>
                <dd>{lastOrder.nombre}</dd>
                <dt>Producto</dt>
                <dd>{lastOrder.producto}</dd>
                <dt>Fecha de entrega</dt>
                <dd>{formatDate(lastOrder.fecha)}</dd>
                <dt>Cantidad</dt>
                <dd>{lastOrder.cantidad}</dd>
              </dl>
            </div>
          ) : null}

          <div className="modal__acciones">
            <button
              type="button"
              className="modal__boton"
              onClick={closeSuccessModal}
            >
              Cerrar
            </button>
          </div>
        </Modal>
      ) : null}
    </section>
  );
}
