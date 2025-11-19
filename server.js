const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Datos en memoria
let rutas = [
  {
    id: 1,
    origen: 'Bogotá', 
    destino: 'Medellín',
    descripcion: 'Ruta panorámica por las montañas con paradas en restaurantes típicos. Incluye wifi y refrigerio.',
    precio: 45000,
    asientos_disponibles: 10,
    horario: '06:00 AM',
    duracion: '8 horas'
  },
  {
    id: 2,
    origen: 'Cali',
    destino: 'Pasto', 
    descripcion: 'Viaje directo con aire acondicionado, servicio a bordo y entretenimiento.',
    precio: 38000,
    asientos_disponibles: 10,
    horario: '08:00 AM',
    duracion: '6 horas'
  },
  {
    id: 3,
    origen: 'Popayán',
    destino: 'Ipiales',
    descripcion: 'Ruta internacional con paso fronterizo a Ecuador. Visa incluida para colombianos.',
    precio: 52000,
    asientos_disponibles: 10,
    horario: '05:00 AM',
    duracion: '8 horas'
  },
  {
    id: 4,
    origen: 'Armenia',
    destino: 'Pereira',
    descripcion: 'Viaje corto por el eje cafetero con degustación de café y visita a finca cafetera.',
    precio: 25000,
    asientos_disponibles: 10,
    horario: '07:00 AM',
    duracion: '3 horas'
  }
];

let reservas = [];
let nextReservaId = 1;

// Obtener todas las rutas
app.get('/rutas', (req, res) => {
  res.json(rutas);
});

// Obtener una ruta específica
app.get('/rutas/:id', (req, res) => {
  const ruta = rutas.find(r => r.id == req.params.id);
  if (!ruta) return res.status(404).send('Ruta no encontrada');
  res.json(ruta);
});

// Crear nueva reserva
app.post('/reservas', (req, res) => {
  const { ruta_id, nombre_pasajero, email, telefono, cantidad_asientos } = req.body;

  // Validaciones
  if (!nombre_pasajero || !email || !ruta_id || !cantidad_asientos) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  if (cantidad_asientos > 10) {
    return res.status(400).json({ error: 'Máximo 10 asientos por reserva' });
  }

  const ruta = rutas.find(r => r.id == ruta_id);
  if (!ruta) return res.status(404).send('Ruta no encontrada');
  
  if (ruta.asientos_disponibles < cantidad_asientos) {
    return res.status(400).json({ 
      error: `Solo quedan ${ruta.asientos_disponibles} asientos disponibles` 
    });
  }

  const total_pago = ruta.precio * cantidad_asientos;

  // Crear reserva
  const nuevaReserva = {
    id: nextReservaId++,
    ruta_id: parseInt(ruta_id),
    nombre_pasajero,
    email,
    telefono,
    cantidad_asientos,
    total_pago,
    fecha_reserva: new Date().toISOString(),
    origen: ruta.origen,
    destino: ruta.destino,
    horario: ruta.horario
  };

  reservas.push(nuevaReserva);

  // Actualizar asientos disponibles
  ruta.asientos_disponibles -= cantidad_asientos;

  res.json({ 
    id: nuevaReserva.id,
    total_pago: total_pago,
    mensaje: 'Reserva creada exitosamente'
  });
});

// Obtener todas las reservas (para posibles extensiones)
app.get('/reservas', (req, res) => {
  res.json(reservas);
});

// Servir archivos estáticos
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Endpoint para resetear datos (útil para demo)
app.post('/reset', (req, res) => {
  rutas.forEach(ruta => {
    ruta.asientos_disponibles = 10;
  });
  reservas = [];
  nextReservaId = 1;
  res.json({ mensaje: 'Datos reseteados exitosamente' });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor de transporte corriendo en http://localhost:${PORT}`);
  console.log('✅ Modo demo - Datos en memoria');
});