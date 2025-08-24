import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';
import bcrypt from 'bcrypt';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const port = 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// __dirname para ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Servir archivos estáticos (public/index.html)
app.use(express.static(path.join(__dirname, 'public')));

// Conexión a la base de datos
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'biblioteca'
});

db.connect((err) => {
  if (err) {
    console.error('Error conectando a la base de datos:', err.message);
    process.exit(1);
  }
  console.log('Conectado a la base de datos MySQL.');
});

// Ruta de login
app.post('/api/login', (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.status(400).json({ message: 'Usuario y contraseña son obligatorios' });
  }

  db.query('SELECT * FROM usuarios WHERE usuario = ?', [usuario], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error en el servidor' });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: 'Usuario no encontrado' });
    }

    const user = results[0];

    bcrypt.compare(password, user.password, (err, ok) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Error en la validación de contraseña' });
      }

      if (!ok) {
        return res.status(401).json({ message: 'Contraseña incorrecta' });
      }

      // Aquí podrías generar un JWT o una sesión
      return res.json({ message: 'Login exitoso' });
    });
  });
});

// (Opcional) Ruta raíz explícita si no quieres usar static index
// app.get('/', (req, res) => {
//   res.sendFile(path.join(__dirname, 'public', 'index.html'));
// });

app.listen(port, () => {
  console.log(`Servidor escuchando en http://localhost:${port}`);
});