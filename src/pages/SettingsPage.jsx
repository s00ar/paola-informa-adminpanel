import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

const documentPath = ['settings', 'general'];

export default function SettingsPage() {
  const [form, setForm] = useState({
    maintenanceMessage: '',
    appVersionRequired: '',
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      setError('');
      try {
        const snapshot = await getDoc(doc(db, ...documentPath));
        if (snapshot.exists()) {
          setForm((prev) => ({ ...prev, ...snapshot.data() }));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatus('');
    setError('');

    try {
      await setDoc(doc(db, ...documentPath), form, { merge: true });
      setStatus('Configuración guardada correctamente.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel">
      <div className="panel__header">
        <h1 className="panel__title">Configuración</h1>
      </div>
      {loading ? (
        <p>Cargando configuración…</p>
      ) : (
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Mensaje de mantenimiento</span>
            <textarea
              name="maintenanceMessage"
              value={form.maintenanceMessage}
              onChange={handleChange}
              rows={3}
            />
          </label>
          <label className="field">
            <span>Versión mínima requerida</span>
            <input
              name="appVersionRequired"
              value={form.appVersionRequired}
              onChange={handleChange}
              placeholder="1.0.0"
            />
          </label>
          {error && <div className="alert alert--error">{error}</div>}
          {status && <div className="alert alert--success">{status}</div>}
          <button type="submit" className="btn" disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </form>
      )}
    </section>
  );
}
