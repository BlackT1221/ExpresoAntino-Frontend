import { useEffect, useState } from 'react'
import './App.css'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
const API_BASE_URL = `${BASE_URL}/api/v1/shipments`;

function App() {
  const [shipments, setShipments] = useState([]);

  const [tracking, setTracking] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');

  const statusOptions = [
    "PENDIENTE", "COLECTADO", "EN_TRANSITO",
    "EN_REPARTO", "ENTREGADO", "EXCEPCION"
  ];

  const fetchShipments = () => {
    fetch(`${API_BASE_URL}/`)
      .then(response => response.json())
      .then(data => setShipments(data))
      .catch(error => console.error("Error cargando envíos:", error));
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  const handleCreateShipment = (e) => {
    e.preventDefault();

    const newShipment = {
      tracking_number: tracking,
      origin: origin,
      destination: destination
    };

    fetch(`${API_BASE_URL}/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newShipment)
    })
      .then(response => {
        if (response.ok) {
          setTracking('');
          setOrigin('');
          setDestination('');
          fetchShipments();
        } else {
          alert("Error: Verifica que el Tracking Number no esté repetido.");
        }
      });
  };

  const handleStatusChange = (shipmentId, newStatus) => {
    fetch(`${API_BASE_URL}/${shipmentId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
      .then(response => {
        if (response.ok) {
          fetchShipments();
        }
      });
  };

  return (
    <div className="dashboard-container">
      <h1 className="header-title">Panel de Operaciones - Andino</h1>
      <div className="card">
        <form className="create-form" onSubmit={handleCreateShipment}>
          <div className="input-group">
            <label>Tracking Number</label>
            <input
              type="text"
              placeholder="Ej. AND-1005"
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Origen</label>
            <input
              type="text"
              placeholder="Ciudad, Bodega..."
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Destino</label>
            <input
              type="text"
              placeholder="Ciudad, Sede..."
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary">Registrar Envío</button>
        </form>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Tracking</th>
              <th>Ruta (Origen ➔ Destino)</th>
              <th>Estado Actual</th>
              <th>Acción Operario</th>
            </tr>
          </thead>
          <tbody>
            {shipments.map(shipment => (
              <tr key={shipment.id}>
                <td><strong>{shipment.tracking_number}</strong></td>
                <td>{shipment.origin} ➔ {shipment.destination}</td>
                <td>
                  <span className={`status-badge badge-${shipment.status}`}>
                    {shipment.status.replace('_', ' ')}
                  </span>
                </td>
                <td>
                  <select
                    className="status-select"
                    value={shipment.status}
                    onChange={(e) => handleStatusChange(shipment.id, e.target.value)}
                  >
                    {statusOptions.map(status => (
                      <option key={status} value={status}>
                        Cambiar a: {status.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer className="dashboard-footer">
        <a
          href={`${API_BASE_URL}/api/v1/shipments`}
          target="_blank"
          rel="noopener noreferrer"
        >
          API REST
        </a>

        <span className="footer-separator">•</span>

        <a
          href={`${BASE_URL}/docs`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Documentación API
        </a>

        <span className="footer-separator">•</span>

        <a
          href="https://github.com/BlackT1221"
          target="_blank"
          rel="noopener noreferrer"
        >
          Mi GitHub
        </a>
      </footer>
    </div>
  )
}

export default App