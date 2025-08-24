import bcrypt from 'bcrypt';
import mysql from 'mysql2';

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

const saltRounds = 10;
const user = 'juan';
const password = 'contraseña123';

bcrypt.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error('Error generando hash:', err.message);
    db.end();
    return;
  }

  db.query(
    'INSERT INTO usuarios (usuario, password) VALUES (?, ?)',
    [user, hash],
    (err) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          console.log('El usuario ya existe, no se insertó de nuevo.');
        } else {
          console.error('Error insertando usuario:', err.message);
        }
      } else {
        console.log('Usuario registrado en la base de datos');
      }
      db.end();
    }
  );
});