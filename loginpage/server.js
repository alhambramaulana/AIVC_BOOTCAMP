import { readFileSync, writeFileSync } from 'node:fs';
import { URL } from 'node:url';
import express from 'express';

const USERS_FILE = new URL('./users.json', import.meta.url);
const app = express();

app.use(express.json());

function readUsers() {
  return JSON.parse(readFileSync(USERS_FILE, 'utf-8'));
}

function writeUsers(users) {
  writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

app.post('/api/register', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required.' });
  }
  const users = readUsers();
  if (users.find(u => u.email === email)) {
    return res.status(409).json({ error: 'Email already registered.' });
  }
  users.push({ email, password });
  writeUsers(users);
  res.status(201).json({ message: 'Registration successful.' });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = readUsers().find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  res.json({ message: 'Login successful.', email });
});

app.get('/', (req, res) => {
  res.sendFile(new URL('./login.html', import.meta.url).pathname);
});

app.use(express.static('.'));

app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
