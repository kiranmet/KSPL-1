@echo off
set DB_HOST=localhost
set DB_PORT=5432
set DB_NAME=postgres
set DB_USER=postgres
set DB_PASSWORD=shelbygt500
echo Testing connection to postgres database...
node -e "const {Client} = require('pg'); const client = new Client({host: 'localhost', port: 5432, database: 'postgres', user: 'postgres', password: 'shelbygt500'}); client.connect().then(() => { console.log('Connected to postgres successfully'); return client.query('SELECT datname FROM pg_database WHERE datname = $1', ['evershop']); }).then(res => { console.log('Evershop database exists:', res.rows.length > 0); console.log('Found databases with evershop:', res.rows); if (res.rows.length === 0) { console.log('Creating evershop database...'); return client.query('CREATE DATABASE evershop'); } else { console.log('Database already exists, skipping creation'); } }).then(() => { console.log('Database ready!'); client.end(); process.exit(0); }).catch(err => { console.error('Error:', err.message); if (client) client.end(); process.exit(1); });"
pause
