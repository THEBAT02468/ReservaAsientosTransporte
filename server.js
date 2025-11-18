const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const db = new sqlite3.Database('./transporte.db');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Crear tablas si no existen
db.serialize(() => {
  // Tabla de rutas
  db.run(`
    CREATE TABLE IF NOT EXISTS rutas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      origen TEXT NOT NULL,
      destino TEXT NOT NULL,
      descripcion TEXT,
      precio REAL NOT NULL,
      asientos_disponibles INTEGER DEFAULT 10,
      horario TEXT,
      imagen TEXT,
      duracion TEXT
    )
  `);

  // Tabla de reservas
  db.run(`
    CREATE TABLE IF NOT EXISTS reservas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ruta_id INTEGER NOT NULL,
      nombre_pasajero TEXT NOT NULL,
      email TEXT NOT NULL,
      telefono TEXT,
      cantidad_asientos INTEGER DEFAULT 1,
      fecha_reserva DATETIME DEFAULT CURRENT_TIMESTAMP,
      total_pago REAL NOT NULL,
      estado TEXT DEFAULT 'confirmada',
      FOREIGN KEY (ruta_id) REFERENCES rutas (id)
    )
  `);

  // Insertar rutas iniciales
  db.get('SELECT COUNT(*) as count FROM rutas', (err, row) => {
    if (row.count === 0) {
      const rutasIniciales = [
        {
          origen: 'Bogotá', 
          destino: 'Medellín',
          descripcion: 'Ruta panorámica por las montañas con paradas en restaurantes típicos. Incluye wifi y refrigerio.',
          precio: 45000,
          asientos_disponibles: 10,
          horario: '06:00 AM',
          imagen: 'ruta1.jpg',
          duracion: '8 horas'
        },
        {
          origen: 'Cali',
          destino: 'Pasto', 
          descripcion: 'Viaje directo con aire acondicionado, servicio a bordo y entretenimiento.',
          precio: 38000,
          asientos_disponibles: 10,
          horario: '08:00 AM',
          imagen: 'ruta2.jpg',
          duracion: '6 horas'
        },
        {
          origen: 'Popayán',
          destino: 'Ipiales',
          descripcion: 'Ruta internacional con paso fronterizo a Ecuador. Visa incluida para colombianos.',
          precio: 52000,
          asientos_disponibles: 10,
          horario: '05:00 AM',
          imagen: 'ruta3.jpg',
          duracion: '8 horas'
        },
        {
          origen: 'Armenia',
          destino: 'Pereira',
          descripcion: 'Viaje corto por el eje cafetero con degustación de café y visita a finca cafetera.',
          precio: 25000,
          asientos_disponibles: 10,
          horario: '07:00 AM',
          imagen: 'ruta4.jpg',
          duracion: '3 horas'
        }
      ];

      const stmt = db.prepare(`
        INSERT INTO rutas (origen, destino, descripcion, precio, asientos_disponibles, horario, imagen, duracion) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);

      rutasIniciales.forEach(ruta => {
        stmt.run([
          ruta.origen, 
          ruta.destino, 
          ruta.descripcion, 
          ruta.precio, 
          ruta.asientos_disponibles, 
          ruta.horario, 
          ruta.imagen, 
          ruta.duracion
        ]);
      });

      stmt.finalize();
      console.log('✅ Rutas iniciales insertadas');
    }
  });
});

// Obtener todas las rutas
app.get('/rutas', (req, res) => {
  db.all('SELECT * FROM rutas ORDER BY id', [], (err, rows) => {
    if (err) return res.status(500).send(err);
    res.json(rows);
  });
});

// Obtener una ruta específica
app.get('/rutas/:id', (req, res) => {
  db.get('SELECT * FROM rutas WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).send(err);
    if (!row) return res.status(404).send('Ruta no encontrada');
    res.json(row);
  });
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

  db.get('SELECT asientos_disponibles, precio FROM rutas WHERE id = ?', [ruta_id], (err, ruta) => {
    if (err) return res.status(500).send(err);
    if (!ruta) return res.status(404).send('Ruta no encontrada');
    
    if (ruta.asientos_disponibles < cantidad_asientos) {
      return res.status(400).json({ 
        error: `Solo quedan ${ruta.asientos_disponibles} asientos disponibles` 
      });
    }

    const total_pago = ruta.precio * cantidad_asientos;

    db.run(
      `INSERT INTO reservas (ruta_id, nombre_pasajero, email, telefono, cantidad_asientos, total_pago) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [ruta_id, nombre_pasajero, email, telefono, cantidad_asientos, total_pago],
      function (err) {
        if (err) return res.status(500).send(err);
        
        // Actualizar asientos disponibles
        db.run(
          'UPDATE rutas SET asientos_disponibles = asientos_disponibles - ? WHERE id = ?',
          [cantidad_asientos, ruta_id],
          (err) => {
            if (err) return res.status(500).send(err);
            
            res.json({ 
              id: this.lastID,
              total_pago: total_pago,
              mensaje: 'Reserva creada exitosamente'
            });
          }
        );
      }
    );
  });
});

// Obtener todas las reservas
app.get('/reservas', (req, res) => {
  db.all(`
    SELECT r.*, rt.origen, rt.destino, rt.precio, rt.horario
    FROM reservas r 
    JOIN rutas rt ON r.ruta_id = rt.id 
    ORDER BY r.fecha_reserva DESC
  `, [], (err, rows) => {
    if (err) return res.status(500).send(err);
    res.json(rows);
  });
});

// Servir archivos estáticos
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor de transporte corriendo en http://localhost:${PORT}`);
  console.log('✅ Base de datos transporte.db creada automáticamente');
});