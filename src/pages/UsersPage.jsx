import { useEffect, useMemo, useState } from 'react';
import { addDoc, collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase';

const getInitialForm = () => ({
  displayName: '',
  email: '',
});

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(getInitialForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const usersQuery = useMemo(
    () => query(collection(db, 'users'), orderBy('displayName')),
    []
  );

  const loadUsers = async () => {
    const snapshot = await getDocs(usersQuery);
    setUsers(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        await loadUsers();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [usersQuery]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      await addDoc(collection(db, 'users'), {
        displayName: form.displayName,
        email: form.email,
      });
      setForm(getInitialForm());
      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel">
      <div className="panel__header">
        <h1 className="panel__title">Usuarios</h1>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      {loading ? (
        <p>Cargando usuarios…</p>
      ) : (
        <ul className="list">
          {users.map((user) => (
            <li key={user.id} className="list__item">
              <div>
                <h3>{user.displayName}</h3>
                <p>{user.email}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form className="form" onSubmit={handleSubmit}>
        <h2>Nuevo usuario</h2>
        <label className="field">
          <span>Nombre</span>
          <input name="displayName" value={form.displayName} onChange={handleChange} required />
        </label>
        <label className="field">
          <span>Correo</span>
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </form>
    </section>
  );
}
