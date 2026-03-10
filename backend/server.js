const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;
const PARTICIPANTS_FILE = path.join(__dirname, 'participants.txt');

app.use(cors());
app.use(express.json());

if (!fs.existsSync(PARTICIPANTS_FILE)) {
  fs.writeFileSync(PARTICIPANTS_FILE, '', 'utf8');
}

app.post('/register', (req, res) => {
  const { name, department } = req.body;

  if (!name || !department) {
    return res.status(400).json({ error: 'Name and Department are required.' });
  }

  const timestamp = new Date().toISOString();
  const entry = `${name} | ${department} | ${timestamp}\n`;

  fs.appendFile(PARTICIPANTS_FILE, entry, 'utf8', (err) => {
    if (err) {
      console.error('Error writing to file:', err);
      return res.status(500).json({ error: 'Failed to register participant.' });
    }
    console.log(`Registered: ${name} (${department})`);
    res.status(201).json({ message: `Successfully registered ${name}!` });
  });
});

app.get('/participants', (req, res) => {
  fs.readFile(PARTICIPANTS_FILE, 'utf8', (err, data) => {
    if (err) {
      console.error('Error reading file:', err);
      return res.status(500).json({ error: 'Failed to read participants.' });
    }

    const lines = data.trim().split('\n').filter(Boolean);
    const participants = lines.map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      return {
        name: parts[0] || '',
        department: parts[1] || '',
        registeredAt: parts[2] || '',
      };
    });

    res.json(participants);
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Workshop Registration Server running at http://0.0.0.0:${PORT}`);
});
