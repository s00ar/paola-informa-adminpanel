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
  name: '',
  description: '',
  scheduledAt: new Date().toISOString().slice(0, 10),
});

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(getInitialForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const eventsQuery = useMemo(
    () => query(collection(db, 'events'), orderBy('scheduledAt', 'desc')),
    []
  );

  const loadEvents = async () => {
    const snapshot = await getDocs(eventsQuery);
    setEvents(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        await loadEvents();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [eventsQuery]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      await addDoc(collection(db, 'events'), {
        name: form.name,
        description: form.description,
        scheduledAt: Timestamp.fromDate(new Date(form.scheduledAt)),
        createdAt: Timestamp.fromDate(new Date()),
      });
      setForm(getInitialForm());
      await loadEvents();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel">
      <div className="panel__header">
        <h1 className="panel__title">Eventos</h1>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      {loading ? (
        <p>Cargando eventos…</p>
      ) : (
        <ul className="list">
          {events.map((item) => (
            <li key={item.id} className="list__item">
              <div>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                {item.scheduledAt?.toDate && (
                  <span className="list__meta">
                    {item.scheduledAt.toDate().toLocaleDateString()}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <form className="form" onSubmit={handleSubmit}>
        <h2>Nuevo evento</h2>
        <label className="field">
          <span>Nombre</span>
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label className="field">
          <span>Descripción</span>
          <textarea name="description" value={form.description} onChange={handleChange} rows={3} required />
        </label>
        <label className="field">
          <span>Fecha</span>
          <input type="date" name="scheduledAt" value={form.scheduledAt} onChange={handleChange} />
        </label>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </form>
    </section>
  );
}
