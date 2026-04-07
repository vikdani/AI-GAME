import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'game.db');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
    if (err) {
        console.error('Error opening database', err);
        process.exit(1);
    }
});

console.log("--- All Database Entries ---");
db.all('SELECT * FROM scores', [], (err, rows) => {
    if (err) {
        console.error('Error reading data:', err);
    } else {
        console.table(rows);
    }
    db.close();
});
