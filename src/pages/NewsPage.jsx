import { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

const getInitialForm = () => ({
  title: '',
  summary: '',
  publishedAt: new Date().toISOString().slice(0, 10),
});

export default function NewsPage() {
  const [news, setNews] = useState([]);
  const [form, setForm] = useState(getInitialForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const newsQuery = useMemo(
    () => query(collection(db, 'news'), orderBy('publishedAt', 'desc')),
    []
  );

  const loadNews = async () => {
    const snapshot = await getDocs(newsQuery);
    setNews(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
  };

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      try {
        await loadNews();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [newsQuery]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      await addDoc(collection(db, 'news'), {
        title: form.title,
        summary: form.summary,
        publishedAt: Timestamp.fromDate(new Date(form.publishedAt)),
        createdAt: Timestamp.fromDate(new Date()),
      });
      setForm(getInitialForm());
      await loadNews();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta noticia?')) return;
    try {
      await deleteDoc(doc(db, 'news', id));
      setNews((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="panel">
      <div className="panel__header">
        <h1 className="panel__title">Noticias</h1>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      {loading ? (
        <p>Cargando noticias…</p>
      ) : (
        <ul className="list">
          {news.map((item) => (
            <li key={item.id} className="list__item">
              <div>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                {item.publishedAt?.toDate && (
                  <span className="list__meta">
                    {item.publishedAt.toDate().toLocaleDateString()}
                  </span>
                )}
              </div>
              <button type="button" className="link link--danger" onClick={() => handleDelete(item.id)}>
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}

      <form className="form" onSubmit={handleSubmit}>
        <h2>Nueva noticia</h2>
        <label className="field">
          <span>Título</span>
          <input name="title" value={form.title} onChange={handleChange} required />
        </label>
        <label className="field">
          <span>Resumen</span>
          <textarea
            name="summary"
            value={form.summary}
            onChange={handleChange}
            rows={3}
            required
          />
        </label>
        <label className="field">
          <span>Fecha de publicación</span>
          <input type="date" name="publishedAt" value={form.publishedAt} onChange={handleChange} />
        </label>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </form>
    </section>
  );
}
