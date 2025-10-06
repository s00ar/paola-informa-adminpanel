import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout() {
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error al cerrar sesión', error);
    }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="layout__content">
        <header className="topbar">
          <div className="topbar__info">
            <p className="topbar__greeting">Hola, {user?.email}</p>
            <span className="topbar__role">Administrador</span>
          </div>
          <button type="button" className="btn btn--secondary" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </header>
        <main className="workspace">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
