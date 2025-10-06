import { useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

const getInitialForm = () => ({
  title: '',
  body: '',
  scheduledAt: new Date().toISOString().slice(0, 16),
});

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [form, setForm] = useState(getInitialForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const notificationsQuery = useMemo(
    () => query(collection(db, 'notifications'), orderBy('scheduledAt', 'desc')),
    []
  );

  const loadNotifications = async () => {
    const snapshot = await getDocs(notificationsQuery);
    setNotifications(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await loadNotifications();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [notificationsQuery]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await addDoc(collection(db, 'notifications'), {
        title: form.title,
        body: form.body,
        scheduledAt: Timestamp.fromDate(new Date(form.scheduledAt)),
        createdAt: Timestamp.fromDate(new Date()),
      });
      setForm(getInitialForm());
      await loadNotifications();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel">
      <div className="panel__header">
        <h1 className="panel__title">Notificaciones</h1>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      {loading ? (
        <p>Cargando notificaciones…</p>
      ) : (
        <ul className="list">
          {notifications.map((item) => (
            <li key={item.id} className="list__item">
              <div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                {item.scheduledAt?.toDate && (
                  <span className="list__meta">
                    {item.scheduledAt.toDate().toLocaleString()}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <form className="form" onSubmit={handleSubmit}>
        <h2>Nueva notificación</h2>
        <label className="field">
          <span>Título</span>
          <input name="title" value={form.title} onChange={handleChange} required />
        </label>
        <label className="field">
          <span>Mensaje</span>
          <textarea name="body" value={form.body} onChange={handleChange} rows={3} required />
        </label>
        <label className="field">
          <span>Programada para</span>
          <input type="datetime-local" name="scheduledAt" value={form.scheduledAt} onChange={handleChange} />
        </label>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </form>
    </section>
  );
}
