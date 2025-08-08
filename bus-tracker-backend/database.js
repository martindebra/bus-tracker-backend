const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Crear conexión a SQLite
const dbPath = process.env.NODE_ENV === 'production' 
  ? ':memory:' 
  : path.join(__dirname, 'buses.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error conectando a la base de datos:', err);
  } else {
    console.log('✅ Conectado a SQLite');
  }
});

// Inicializar base de datos
function initDatabase() {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS bus_locations (
      bus_id TEXT PRIMARY KEY,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;
  
  db.run(createTableQuery, (err) => {
    if (err) {
      console.error('❌ Error creando tabla:', err);
    } else {
      console.log('✅ Tabla bus_locations lista');
    }
  });
}

// Actualizar ubicación del colectivo
function updateBusLocation(busId, lat, lng) {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT OR REPLACE INTO bus_locations (bus_id, lat, lng, timestamp)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
    `;
    
    db.run(query, [busId, lat, lng], function(err) {
      if (err) {
        reject(err);
      } else {
        console.log(`📍 Ubicación actualizada para ${busId}: ${lat}, ${lng}`);
        resolve();
      }
    });
  });
}

// Obtener ubicación del colectivo
function getBusLocation(busId) {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT lat, lng, timestamp
      FROM bus_locations
      WHERE bus_id = ?
    `;
    
    db.get(query, [busId], (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
}

module.exports = {
  initDatabase,
  updateBusLocation,
  getBusLocation
};