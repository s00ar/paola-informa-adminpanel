import { Link } from 'react-router-dom';

export default function DashboardPage() {
  return (
    <section className="panel">
      <h1 className="panel__title">Dashboard</h1>
      <p className="panel__subtitle">Accesos rápidos</p>
      <div className="grid grid--cards">
        <Link to="/news" className="card card--action card--link">
          <h2>Cargar Noticias</h2>
          <p>Agrega nuevas noticias y mantén informados a los usuarios.</p>
        </Link>
        <Link to="/notifications" className="card card--action card--link">
          <h2>Enviar Notificaciones</h2>
          <p>Envía notificaciones push a la app en tiempo real.</p>
        </Link>
        <Link to="/settings" className="card card--action card--link">
          <h2>Datos de la App</h2>
          <p>Administra todos los datos almacenados en Firebase.</p>
        </Link>
      </div>
    </section>
  );
}
