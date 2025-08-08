const express = require('express');
const cors = require('cors');
const { initDatabase, updateBusLocation, getBusLocation } = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Log de requests
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path} - ${new Date().toLocaleTimeString()}`);
  next();
});

// Inicializar base de datos
initDatabase();

// Endpoint para actualizar ubicación del colectivo
app.post('/update-location', async (req, res) => {
  try {
    const { bus_id, lat, lng } = req.body;
    
    // Validar datos requeridos
    if (!bus_id || typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({ 
        error: 'Faltan datos requeridos: bus_id (string), lat (number), lng (number)' 
      });
    }

    // Validar coordenadas válidas
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ 
        error: 'Coordenadas inválidas. Lat: -90 a 90, Lng: -180 a 180' 
      });
    }

    await updateBusLocation(bus_id, lat, lng);
    
    res.json({ 
      success: true, 
      message: `Ubicación actualizada para ${bus_id}`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Error actualizando ubicación:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint para obtener ubicación del colectivo
app.get('/bus/:id', async (req, res) => {
  try {
    const busId = req.params.id;
    const location = await getBusLocation(busId);
    
    if (!location) {
      return res.status(404).json({ 
        error: `Colectivo '${busId}' no encontrado` 
      });
    }
    
    res.json({
      lat: location.lat,
      lng: location.lng,
      timestamp: location.timestamp
    });
  } catch (error) {
    console.error('❌ Error obteniendo ubicación:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Endpoint de salud del servidor
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Endpoint para listar todos los colectivos
app.get('/buses', (req, res) => {
  // Para el MVP, simplemente devolvemos un mensaje
  res.json({ 
    message: 'Lista de colectivos disponible en próxima versión',
    suggestion: 'Usa GET /bus/:id para obtener ubicación específica'
  });
});

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Endpoint no encontrado',
    available_endpoints: [
      'POST /update-location',
      'GET /bus/:id',
      'GET /health'
    ]
  });
});

app.listen(PORT, () => {
  console.log('\n🚌 Bus Tracker API');
  console.log('==================');
  console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
  console.log(`🔗 http://localhost:${PORT}`);
  console.log(`💚 Endpoints disponibles:`);
  console.log(`   POST /update-location`);
  console.log(`   GET  /bus/:id`);
  console.log(`   GET  /health`);
  console.log('');
});