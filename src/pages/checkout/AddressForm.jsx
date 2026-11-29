import { useState } from 'react';
import { CircleAlert, MapPin, Phone, User } from 'lucide-react';
import { Button, FormField } from '../../components';
import { haptics } from '../../services/haptics';
import { validateCity, validateFullName, validateRequiredPhone, validateStreet } from '../../utils/validators';
import form from '../auth/authForm.module.css';

// Morada DEMONSTRATIVA: nada aqui é usado para entregas reais. Usa dados fictícios se preferires.
export function AddressForm({ initial, submitLabel, onSubmit, children }) {
  const [values, setValues] = useState({
    fullName: initial?.fullName ?? '',
    phone: initial?.phone ?? '',
    street: initial?.street ?? '',
    city: initial?.city ?? '',
    notes: initial?.notes ?? '',
  });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const errors = {
    fullName: validateFullName(values.fullName),
    phone: validateRequiredPhone(values.phone),
    street: validateStreet(values.street),
    city: validateCity(values.city),
  };
  const visible = (field) => (touched[field] || submitted ? errors[field] : '');
  const bind = (field) => ({
    value: values[field],
    error: visible(field),
    onChange: (e) => setValues((v) => ({ ...v, [field]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [field]: true })),
    disabled: busy,
  });

  const submit = async (event) => {
    event.preventDefault();
    setSubmitted(true);
    setFormError('');
    if (Object.values(errors).some(Boolean)) {
      haptics.error();
      return;
    }
    setBusy(true);
    try {
      await onSubmit({
        fullName: values.fullName.trim().replace(/\s+/g, ' '),
        phone: values.phone.trim(),
        street: values.street.trim(),
        city: values.city.trim(),
        notes: values.notes.trim(),
      });
    } catch (error) {
      setFormError(error?.friendly || 'Não foi possível guardar a morada. Tenta novamente.');
      haptics.error();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={form.form} onSubmit={submit} noValidate>
      <FormField label="Nome de quem recebe" icon={User} placeholder="Ex.: Maria da Silva" autoComplete="name" autoCapitalize="words" {...bind('fullName')} />
      <FormField label="Telefone" type="tel" icon={Phone} placeholder="+244 900 000 000" inputMode="tel" autoComplete="tel" {...bind('phone')} />
      <FormField label="Rua e bairro" icon={MapPin} placeholder="Ex.: Rua da Missão, Maianga" autoComplete="street-address" {...bind('street')} />
      <FormField label="Município / cidade" placeholder="Ex.: Luanda" autoComplete="address-level2" {...bind('city')} />
      <FormField label="Ponto de referência (opcional)" placeholder="Ex.: Junto à farmácia" {...bind('notes')} />
      {children}
      {formError && (
        <p className={`${form.banner} ${form.error}`} role="alert">
          <CircleAlert size={18} strokeWidth={1.9} aria-hidden="true" />
          <span>{formError}</span>
        </p>
      )}
      <Button type="submit" size="lg" fullWidth loading={busy}>
        {submitLabel}
      </Button>
    </form>
  );
}
