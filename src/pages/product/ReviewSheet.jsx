import { useEffect, useRef, useState } from 'react';
import { Camera, CircleAlert } from 'lucide-react';
import { Avatar, Button, Modal, RatingStars, TextArea } from '../../components';
import { haptics } from '../../services/haptics';
import { fileToAvatarDataUrl } from '../../utils/image';
import styles from './ReviewSheet.module.css';
import form from '../auth/authForm.module.css';

// Criar ou editar a avaliação do utilizador (uma por produto). A foto é opcional e reduzida no dispositivo.
export function ReviewSheet({ open, onClose, productName, existing, onSubmit, onDelete }) {
  const fileRef = useRef(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [photo, setPhoto] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setRating(existing?.rating ?? 0);
    setComment(existing?.comment ?? '');
    setPhoto(existing?.photoDataUrl ?? '');
    setSubmitted(false);
    setError('');
    setBusy(false);
  }, [open, existing]);

  const errors = {
    rating: rating < 1 ? 'Escolhe uma classificação de 1 a 5 estrelas.' : '',
    comment: comment.trim().length < 3 ? 'Escreve um comentário (mínimo 3 caracteres).' : '',
  };

  const pickPhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setPhoto(await fileToAvatarDataUrl(file, 480, 0.8));
    } catch (e) {
      setError(e.message || 'Não foi possível usar essa imagem.');
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitted(true);
    setError('');
    if (errors.rating || errors.comment) {
      haptics.error();
      return;
    }
    setBusy(true);
    try {
      await onSubmit({ rating, comment, photoDataUrl: photo });
    } catch (e) {
      setError(e?.friendly || 'Não foi possível guardar a avaliação.');
      haptics.error();
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await onDelete();
    } catch (e) {
      setError(e?.friendly || 'Não foi possível remover a avaliação.');
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={() => !busy && onClose()} title={existing ? 'Editar a tua avaliação' : 'Avaliar produto'} dismissible={!busy}>
      <form className={styles.form} onSubmit={submit} noValidate>
        <p className={styles.product}>{productName}</p>

        <div>
          <RatingStars interactive value={rating} onChange={setRating} size={34} />
          {submitted && errors.rating && <p className={styles.error} role="alert">{errors.rating}</p>}
        </div>

        <TextArea
          label="O teu comentário"
          placeholder="Conta como foi a tua experiência"
          maxLength={500}
          value={comment}
          error={submitted ? errors.comment : ''}
          onChange={(e) => setComment(e.target.value)}
          disabled={busy}
        />

        <div className={styles.photo}>
          {photo ? <Avatar src={photo} size={64} className={styles.thumb} /> : null}
          <Button variant="soft" size="sm" icon={Camera} onClick={() => fileRef.current?.click()} disabled={busy}>
            {photo ? 'Alterar foto' : 'Adicionar foto (opcional)'}
          </Button>
          {photo && (
            <button type="button" className={styles.remove} onClick={() => setPhoto('')} disabled={busy}>Remover foto</button>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={pickPhoto} aria-label="Escolher fotografia" />
        </div>

        {error && (
          <p className={`${form.banner} ${form.error}`} role="alert">
            <CircleAlert size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}

        <Button type="submit" size="lg" fullWidth loading={busy}>
          {existing ? 'Guardar alterações' : 'Publicar avaliação'}
        </Button>
        {existing && (
          <button type="button" className={styles.delete} onClick={remove} disabled={busy}>
            Remover a minha avaliação
          </button>
        )}
      </form>
    </Modal>
  );
}
