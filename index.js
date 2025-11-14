const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();

app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'cdfile9090',
    database: 'cardealer'
});

db.getConnection((err) => {
    if (err) return console.error('DB connection error:', err.message);
    console.log('Connected to MySQL Server');
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    const sql = "SELECT * FROM users WHERE username = ? AND password = ?;";
    db.query(sql, [username, password], (err, result) => {
        if (err) return res.status(500).json({ error: 'SQL error', details: err });
        if (result.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
        const user = result[0];
        res.json({ id: user.id, username: user.username, role: user.role });
    });
});

app.get('/cars', (req, res) => {
    db.query('SELECT * FROM cars;', (err, result) => {
        if (err) return res.status(500).json({ error: 'SQL error', details: err });
        res.json(result);
    });
});

app.get('/cars/:id', (req, res) => {
    const id = req.params.id;
    db.query('SELECT * FROM cars WHERE id = ?;', [id], (err, result) => {
        if (err) return res.status(500).json({ error: 'SQL error', details: err });
        if (result.length === 0) return res.status(404).json({ message: 'Car not found' });
        res.json(result[0]);
    });
});

app.post('/addcar', (req, res) => {
    const { name, model, year, price, color, mileage } = req.body;
    const sql = `
        INSERT INTO cars (name, model, year, price, color, mileage)
        VALUES (?, ?, ?, ?, ?, ?);
    `;
    db.query(sql, [name, model, Number(year), Number(price), color, Number(mileage)], (err, result) => {
        if (err) return res.status(500).json({ message: 'Insert failed', details: err });
        res.status(200).json({ message: 'Car added', id: result.insertId });
    });
});

app.put('/updatecar/:id', (req, res) => {
    const id = req.params.id;
    const { name, model, year, price, color, mileage } = req.body;
    const sql = `
        UPDATE cars 
        SET name = ?, model = ?, year = ?, price = ?, color = ?, mileage = ?
        WHERE id = ?;
    `;
    db.query(sql, [name, model, Number(year), Number(price), color, Number(mileage), id], (err, result) => {
        if (err) return res.status(500).json({ message: 'Update failed', details: err });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Car not found' });
        res.status(200).json({ message: 'Car updated successfully' });
    });
});

app.delete('/deletecar/:id', (req, res) => {
    const id = req.params.id;
    db.query('DELETE FROM cars WHERE id = ?;', [id], (err, result) => {
        if (err) return res.status(500).json({ message: 'Delete failed', details: err });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'Car not found' });
        res.status(200).json({ message: 'Car deleted successfully' });
    });
});

app.listen(3001, () => console.log('Running on port 3001'));
