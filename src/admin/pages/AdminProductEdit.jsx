import { useEffect, useState } from 'react';
import { CircleAlert, Plus, Trash2 } from 'lucide-react';
import { AppHeader, Button, EmptyState, FormField, LoadingScreen, Modal, ProductImage, Select, Switch, TextArea } from '../../components';
import { Screen } from '../../navigation/Screen';
import { useNavigation } from '../../navigation/NavigationContext';
import { useCatalog } from '../../contexts/CatalogContext';
import { useToast } from '../../contexts/ToastContext';
import { friendlyError } from '../../services/authService';
import { haptics } from '../../services/haptics';
import { assetUrl } from '../../utils/assets';
import { AdminGuard } from '../components/AdminGuard';
import { useAsync } from '../hooks/useAsync';
import { deleteProduct, fetchCategories, fetchProductById, recountProductRating, saveProduct } from '../services/adminService';
import form from '../../pages/auth/authForm.module.css';
import styles from '../admin.module.css';
import local from './AdminProductEdit.module.css';

const MAX_IMAGES = 6;
const MAX_COLORS = 6;

// Imagens de produto: URLs HTTPS (sem Firebase Storage no plano Spark). Mantêm-se as de demonstração incluídas na app.
export const isValidImageRef = (value) => {
  const v = value.trim();
  if (v.startsWith('demo/')) return true;
  try {
    const url = new URL(v);
    return url.protocol === 'https:' && Boolean(url.hostname.includes('.'));
  } catch {
    return false;
  }
};

const digits = (value) => String(value ?? '').replace(/\D/g, '');
const toInt = (value) => (digits(value) ? Number(digits(value)) : null);

const emptyForm = {
  name: '', description: '', categoryId: '', price: '', salePrice: '', stock: '0',
  images: [''], sizes: '', colors: [], storeName: 'Bug Store Oficial', storeLocation: 'Luanda, Angola',
  published: false, featured: false,
};

const toForm = (p) => ({
  name: p.name ?? '',
  description: p.description ?? '',
  categoryId: p.categoryId ?? '',
  price: String(p.price ?? ''),
  salePrice: p.salePrice ? String(p.salePrice) : '',
  stock: String(p.stock ?? 0),
  images: p.images?.length ? p.images : [''],
  sizes: (p.variants?.sizes ?? []).join(', '),
  colors: (p.variants?.colors ?? []).map((c) => ({ name: c.name, hex: c.hex })),
  storeName: p.store?.name ?? 'Bug Store Oficial',
  storeLocation: p.store?.location ?? 'Luanda, Angola',
  published: Boolean(p.published),
  featured: Boolean(p.featured),
});

function validate(f) {
  const errors = {};
  if (f.name.trim().length < 3) errors.name = 'O nome precisa de pelo menos 3 caracteres.';
  if (f.description.trim().length < 10) errors.description = 'Escreve uma descrição (mínimo 10 caracteres).';
  if (!f.categoryId) errors.categoryId = 'Escolhe uma categoria.';
  const price = toInt(f.price);
  if (!price || price < 1) errors.price = 'Indica o preço em Kz.';
  const sale = toInt(f.salePrice);
  if (f.salePrice.trim() && (!sale || (price && sale >= price))) errors.salePrice = 'O preço promocional tem de ser menor que o preço.';
  if (toInt(f.stock) == null) errors.stock = 'Indica o stock (0 se esgotado).';
  const images = f.images.map((i) => i.trim()).filter(Boolean);
  if (images.length === 0) errors.images = 'Adiciona pelo menos uma imagem (URL https://).';
  else if (images.some((i) => !isValidImageRef(i))) errors.images = 'Todas as imagens têm de ser URLs https:// válidos.';
  if (f.colors.some((c) => !c.name.trim())) errors.colors = 'Dá um nome a cada cor.';
  return errors;
}

function Editor({ id }) {
  const navigation = useNavigation();
  const catalog = useCatalog();
  const toast = useToast();
  const categories = useAsync(fetchCategories, []);
  const existing = useAsync(() => (id ? fetchProductById(id) : Promise.resolve(null)), [id]);

  const [f, setF] = useState(emptyForm);
  const [loaded, setLoaded] = useState(!id);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (id && existing.status === 'ready' && existing.data && !loaded) {
      setF(toForm(existing.data));
      setLoaded(true);
    }
  }, [id, existing.status, existing.data, loaded]);

  const set = (patch) => setF((current) => ({ ...current, ...patch }));
  const errors = validate(f);
  const shown = (key) => (submitted ? errors[key] : '');
  const header = <AppHeader back title={id ? 'Editar produto' : 'Novo produto'} />;

  if (categories.status === 'loading' || existing.status === 'loading' || !loaded) {
    if (id && existing.status === 'ready' && !existing.data) {
      return <Screen header={header}><EmptyState kind="generic" title="Produto não encontrado" actionLabel="Voltar" onAction={navigation.pop} /></Screen>;
    }
    return <Screen header={header}><LoadingScreen inline /></Screen>;
  }

  const category = (categories.data ?? []).find((c) => c.id === f.categoryId);

  const save = async (event) => {
    event.preventDefault();
    setSubmitted(true);
    setError('');
    if (Object.keys(errors).length) {
      haptics.error();
      return;
    }
    setBusy(true);
    try {
      const price = toInt(f.price);
      const sale = toInt(f.salePrice);
      const payload = {
        name: f.name.trim().replace(/\s+/g, ' '),
        description: f.description.trim(),
        categoryId: f.categoryId,
        categoryName: category?.name ?? existing.data?.categoryName ?? '',
        price,
        salePrice: sale && sale < price ? sale : null,
        stock: toInt(f.stock),
        images: f.images.map((i) => i.trim()).filter(Boolean),
        variants: {
          sizes: f.sizes.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12),
          colors: f.colors.map((c) => ({ name: c.name.trim(), hex: c.hex })),
        },
        store: { id: existing.data?.store?.id ?? 'loja', name: f.storeName.trim() || 'Loja', verified: existing.data?.store?.verified ?? true, location: f.storeLocation.trim() },
        featured: f.featured,
        published: f.published,
      };
      await saveProduct(id, payload);
      catalog.refresh();
      haptics.success();
      toast.success(id ? 'Produto atualizado' : 'Produto criado');
      navigation.pop();
    } catch (e) {
      setError(friendlyError(e));
      haptics.error();
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteProduct(id);
      catalog.refresh();
      toast.success('Produto eliminado');
      setConfirmDelete(false);
      navigation.pop();
    } catch (e) {
      setConfirmDelete(false);
      setError(friendlyError(e));
      setBusy(false);
    }
  };

  const recount = async () => {
    try {
      const result = await recountProductRating(id);
      catalog.applyReviewStats(id, result);
      toast.success(`Avaliações recalculadas: ${String(result.rating).replace('.', ',')} (${result.count})`);
    } catch (e) {
      toast.error(friendlyError(e));
    }
  };

  return (
    <Screen header={header}>
      <form className={styles.stack} onSubmit={save} noValidate>
        <FormField label="Nome" value={f.name} onChange={(e) => set({ name: e.target.value })} error={shown('name')} disabled={busy} />
        <TextArea label="Descrição" value={f.description} maxLength={2000} onChange={(e) => set({ description: e.target.value })} error={shown('description')} disabled={busy} />
        <Select label="Categoria" value={f.categoryId} onChange={(v) => set({ categoryId: v })} options={(categories.data ?? []).map((c) => ({ value: c.id, label: c.name }))} placeholder="Escolhe uma categoria" error={shown('categoryId')} disabled={busy} />

        <div className={styles.grid2}>
          <FormField label="Preço (Kz)" inputMode="numeric" value={f.price} onChange={(e) => set({ price: e.target.value })} error={shown('price')} disabled={busy} />
          <FormField label="Preço promocional" inputMode="numeric" placeholder="Opcional" value={f.salePrice} onChange={(e) => set({ salePrice: e.target.value })} error={shown('salePrice')} disabled={busy} />
        </div>
        <FormField label="Stock" inputMode="numeric" value={f.stock} onChange={(e) => set({ stock: digits(e.target.value) })} error={shown('stock')} disabled={busy} />

        <section className={styles.card}>
          <h2 className={styles.heading}>Imagens (URLs https://)</h2>
          <p className={styles.note}>A primeira imagem é a principal. Usa ligações públicas HTTPS (não há carregamento de ficheiros no plano gratuito).</p>
          {f.images.map((url, index) => (
            <div className={local.imageRow} key={index}>
              <div className={local.preview}>{url.trim() && isValidImageRef(url) ? <ProductImage src={assetUrl(url.trim())} alt="" /> : null}</div>
              <FormField
                className={local.imageField}
                aria-label={`Imagem ${index + 1}`}
                placeholder="https://…"
                value={url}
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                onChange={(e) => set({ images: f.images.map((v, i) => (i === index ? e.target.value : v)) })}
                disabled={busy}
              />
              <button type="button" className={local.iconBtn} aria-label={`Remover imagem ${index + 1}`} onClick={() => set({ images: f.images.length > 1 ? f.images.filter((_, i) => i !== index) : [''] })}>
                <Trash2 size={18} strokeWidth={1.8} />
              </button>
            </div>
          ))}
          {shown('images') && <p className={local.error} role="alert">{shown('images')}</p>}
          {f.images.length < MAX_IMAGES && (
            <Button variant="soft" size="sm" icon={Plus} onClick={() => set({ images: [...f.images, ''] })}>Adicionar imagem</Button>
          )}
        </section>

        <section className={styles.card}>
          <h2 className={styles.heading}>Variantes</h2>
          <FormField label="Tamanhos (separados por vírgula)" placeholder="Ex.: S, M, L, XL ou 40, 41, 42" value={f.sizes} onChange={(e) => set({ sizes: e.target.value })} disabled={busy} />
          <p className={styles.note}>Deixa vazio se o produto não tem tamanhos. Cores: a 1.ª e a 2.ª cor mostram a 1.ª e a 2.ª imagem.</p>
          {f.colors.map((color, index) => (
            <div className={local.colorRow} key={index}>
              <input type="color" aria-label={`Cor ${index + 1}`} className={local.picker} value={color.hex} onChange={(e) => set({ colors: f.colors.map((c, i) => (i === index ? { ...c, hex: e.target.value } : c)) })} />
              <FormField className={local.imageField} aria-label={`Nome da cor ${index + 1}`} placeholder="Nome (ex.: Preto)" value={color.name} onChange={(e) => set({ colors: f.colors.map((c, i) => (i === index ? { ...c, name: e.target.value } : c)) })} disabled={busy} />
              <button type="button" className={local.iconBtn} aria-label={`Remover cor ${index + 1}`} onClick={() => set({ colors: f.colors.filter((_, i) => i !== index) })}>
                <Trash2 size={18} strokeWidth={1.8} />
              </button>
            </div>
          ))}
          {shown('colors') && <p className={local.error} role="alert">{shown('colors')}</p>}
          {f.colors.length < MAX_COLORS && (
            <Button variant="soft" size="sm" icon={Plus} onClick={() => set({ colors: [...f.colors, { name: '', hex: '#2b2f33' }] })}>Adicionar cor</Button>
          )}
        </section>

        <div className={styles.grid2}>
          <FormField label="Loja" value={f.storeName} onChange={(e) => set({ storeName: e.target.value })} disabled={busy} />
          <FormField label="Localização" value={f.storeLocation} onChange={(e) => set({ storeLocation: e.target.value })} disabled={busy} />
        </div>

        <section className={styles.card}>
          <Switch label="Publicado (visível na loja)" checked={f.published} onChange={(published) => set({ published })} />
          <Switch label="Destacar na Home (recomendados)" checked={f.featured} onChange={(featured) => set({ featured })} />
        </section>

        {error && (
          <p className={`${form.banner} ${form.error}`} role="alert">
            <CircleAlert size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
        <Button type="submit" size="lg" fullWidth loading={busy}>{id ? 'Guardar alterações' : 'Criar produto'}</Button>

        {id && (
          <>
            <Button variant="soft" onClick={recount} disabled={busy}>Recalcular avaliações</Button>
            <button type="button" className={styles.dangerLink} onClick={() => setConfirmDelete(true)} disabled={busy}>Eliminar produto</button>
          </>
        )}
      </form>

      <Modal open={confirmDelete} onClose={() => !busy && setConfirmDelete(false)} title="Eliminar produto?" variant="dialog" dismissible={!busy}>
        <p className={styles.note}>“{f.name}” deixa de existir. Esta ação não pode ser desfeita. Se só queres escondê-lo, despublica-o.</p>
        <div className={styles.actions}>
          <Button size="sm" variant="soft" onClick={() => setConfirmDelete(false)} disabled={busy}>Cancelar</Button>
          <Button size="sm" variant="danger" onClick={remove} loading={busy}>Eliminar</Button>
        </div>
      </Modal>
    </Screen>
  );
}

export default function AdminProductEdit({ params }) {
  return (
    <AdminGuard title="Produto">
      <Editor id={params.id} key={params.id ?? 'new'} />
    </AdminGuard>
  );
}
