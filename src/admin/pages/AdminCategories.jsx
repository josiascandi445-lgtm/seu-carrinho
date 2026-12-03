import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus } from 'lucide-react';
import { AppHeader, Button, EmptyState, FormField, LoadingScreen, Modal, ProductImage } from '../../components';
import { Screen } from '../../navigation/Screen';
import { useCatalog } from '../../contexts/CatalogContext';
import { useToast } from '../../contexts/ToastContext';
import { friendlyError } from '../../services/authService';
import { assetUrl } from '../../utils/assets';
import { cx } from '../../utils/cx';
import { normalizeText } from '../../utils/text';
import { AdminGuard } from '../components/AdminGuard';
import { useAsync } from '../hooks/useAsync';
import { deleteCategory, fetchAllProducts, fetchCategories, saveCategory, swapCategoryOrder } from '../services/adminService';
import { isValidImageRef } from './AdminProductEdit';
import styles from '../admin.module.css';
import local from './AdminCategories.module.css';

const COLORS = ['#7b97f2', '#f2c14e', '#ee9ca7', '#8fd3b6', '#e9a07a', '#c3d86a', '#b79cf0', '#9fb3c8'];
const slugOf = (name) => normalizeText(name).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function CategoryEditor({ open, category, categories, onClose, onSaved, onRemove }) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [image, setImage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // reinicia ao abrir
  const [lastKey, setLastKey] = useState(null);
  const key = open ? (category?.id ?? 'new') : null;
  if (key !== lastKey) {
    setLastKey(key);
    if (open) {
      setName(category?.name ?? '');
      setColor(category?.color ?? COLORS[0]);
      setImage(category?.image ?? '');
      setSubmitted(false);
      setError('');
      setBusy(false);
    }
  }

  const slug = category?.id ?? slugOf(name);
  const errors = {
    name: name.trim().length < 2 ? 'O nome precisa de pelo menos 2 caracteres.' : !category && categories.some((c) => c.id === slug) ? 'Já existe uma categoria com este nome.' : '',
    image: image.trim() && !isValidImageRef(image) ? 'Usa um URL https:// válido (ou deixa vazio).' : '',
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitted(true);
    if (errors.name || errors.image) return;
    setBusy(true);
    try {
      const order = category?.order ?? Math.max(0, ...categories.map((c) => c.order ?? 0)) + 1;
      await saveCategory(category?.id ?? null, { name: name.trim(), color, image: image.trim(), order, slug });
      toast.success(category ? 'Categoria atualizada' : 'Categoria criada');
      onSaved();
    } catch (e) {
      setError(friendlyError(e));
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={() => !busy && onClose()} title={category ? 'Editar categoria' : 'Nova categoria'} dismissible={!busy}>
      <form className={styles.stack} onSubmit={submit} noValidate>
        <FormField label="Nome" value={name} onChange={(e) => setName(e.target.value)} error={submitted ? errors.name : ''} disabled={busy} />
        <div>
          <p className={local.label}>Cor do cartão</p>
          <div className={local.swatches}>
            {COLORS.map((c) => (
              <button key={c} type="button" aria-label={`Cor ${c}`} aria-pressed={color === c} className={cx(local.swatch, color === c && local.swatchOn)} style={{ background: c }} onClick={() => setColor(c)} />
            ))}
          </div>
        </div>
        <FormField label="Imagem (URL https://, opcional)" placeholder="https://…" inputMode="url" autoCapitalize="none" value={image} onChange={(e) => setImage(e.target.value)} error={submitted ? errors.image : ''} disabled={busy} />
        {error && <p role="alert" className={local.error}>{error}</p>}
        <Button type="submit" size="lg" fullWidth loading={busy}>{category ? 'Guardar' : 'Criar categoria'}</Button>
        {category && (
          <button type="button" className={styles.dangerLink} onClick={() => onRemove(category)} disabled={busy}>
            Eliminar categoria
          </button>
        )}
      </form>
    </Modal>
  );
}

function Categories() {
  const catalog = useCatalog();
  const toast = useToast();
  const categories = useAsync(fetchCategories, []);
  const products = useAsync(fetchAllProducts, []);
  const [editing, setEditing] = useState(undefined); // undefined = fechado, null = nova, objeto = editar
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  const header = <AppHeader back title="Categorias" />;
  if (categories.status === 'loading' || products.status === 'loading') return <Screen header={header}><LoadingScreen inline /></Screen>;
  if (categories.status === 'error') return <Screen header={header}><EmptyState kind="error" title="Não foi possível carregar" description={categories.error} actionLabel="Tentar novamente" onAction={categories.reload} /></Screen>;

  const list = categories.data ?? [];
  const countOf = (id) => (products.data ?? []).filter((p) => p.categoryId === id).length;

  const refreshAll = () => {
    categories.reload();
    products.reload();
    catalog.refresh();
  };

  const move = async (index, delta) => {
    const other = list[index + delta];
    if (!other) return;
    try {
      await swapCategoryOrder(list[index], other);
      refreshAll();
    } catch (e) {
      toast.error(friendlyError(e));
    }
  };

  const confirmRemove = async () => {
    setBusy(true);
    try {
      await deleteCategory(removing.id);
      toast.success('Categoria eliminada');
      setRemoving(null);
      refreshAll();
    } catch (e) {
      toast.error(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen header={header}>
      <ul className={styles.list}>
        {list.map((c, index) => (
          <li key={c.id}>
            <div className={styles.row}>
              <span className={local.dot} style={{ background: c.color }} aria-hidden="true" />
              <button type="button" className={`${styles.rowText} ${local.main}`} onClick={() => setEditing(c)}>
                <span className={styles.rowTitle}>{c.name}</span>
                <span className={styles.rowMeta}>{countOf(c.id)} {countOf(c.id) === 1 ? 'produto' : 'produtos'}</span>
              </button>
              {c.image && <div className={local.thumb}><ProductImage src={assetUrl(c.image)} alt="" fit="contain" /></div>}
              <div className={local.move}>
                <button type="button" aria-label={`Subir ${c.name}`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={18} /></button>
                <button type="button" aria-label={`Descer ${c.name}`} disabled={index === list.length - 1} onClick={() => move(index, 1)}><ArrowDown size={18} /></button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {list.length === 0 && <EmptyState kind="generic" title="Sem categorias" description="Cria a primeira categoria." />}
      <div style={{ height: 70 }} />
      <Button className={styles.fab} icon={Plus} onClick={() => setEditing(null)}>Nova categoria</Button>

      <CategoryEditor
        open={editing !== undefined}
        category={editing ?? null}
        categories={list}
        onClose={() => setEditing(undefined)}
        onSaved={() => {
          setEditing(undefined);
          refreshAll();
        }}
        onRemove={(c) => {
          setEditing(undefined);
          setRemoving(c);
        }}
      />

      <Modal open={Boolean(removing)} onClose={() => !busy && setRemoving(null)} title="Eliminar categoria?" variant="dialog" dismissible={!busy}>
        {removing && countOf(removing.id) > 0 ? (
          <>
            <p className={styles.note}>Esta categoria tem {countOf(removing.id)} produto(s). Move-os para outra categoria antes de a eliminar.</p>
            <div className={styles.actions}><Button size="sm" variant="soft" onClick={() => setRemoving(null)}>Entendi</Button></div>
          </>
        ) : (
          <>
            <p className={styles.note}>“{removing?.name}” será eliminada. Esta ação não pode ser desfeita.</p>
            <div className={styles.actions}>
              <Button size="sm" variant="soft" onClick={() => setRemoving(null)} disabled={busy}>Cancelar</Button>
              <Button size="sm" variant="danger" onClick={confirmRemove} loading={busy}>Eliminar</Button>
            </div>
          </>
        )}
      </Modal>
    </Screen>
  );
}

export default function AdminCategories() {
  return (
    <AdminGuard title="Categorias">
      <Categories />
    </AdminGuard>
  );
}
