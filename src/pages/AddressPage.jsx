import { AppHeader } from '../components';
import { Screen } from '../navigation/Screen';
import { useNavigation } from '../navigation/NavigationContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { friendlyError } from '../services/authService';
import { AddressForm } from './checkout/AddressForm';

// Morada demonstrativa guardada no perfil: pré-preenche o checkout.
export default function AddressPage() {
  const auth = useAuth();
  const navigation = useNavigation();
  const toast = useToast();

  const save = async (address) => {
    try {
      await auth.saveAddress(address);
    } catch (error) {
      const wrapped = new Error(friendlyError(error));
      wrapped.friendly = wrapped.message;
      throw wrapped;
    }
    toast.success('Morada guardada');
    navigation.pop();
  };

  const initial = auth.profile?.address ?? { fullName: auth.profile?.displayName ?? '', phone: auth.profile?.phone ?? '' };

  return (
    <Screen header={<AppHeader back title="Moradas" />}>
      <p style={{ margin: '8px 0 16px', color: 'var(--text-2)', fontSize: 14 }}>Morada demonstrativa, usada para pré-preencher o checkout. Podes usar dados fictícios.</p>
      <AddressForm initial={initial} submitLabel="Guardar morada" onSubmit={save} />
    </Screen>
  );
}
