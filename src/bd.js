import {createPool}from "mysql2/promise"
import {
    BD_HOST,
    BD_DATABASE,
    BD_USER,
    BD_PASSWORD,
    BD_PORT,
    BD_SSL
}from './config.js'

export const conmysql=createPool({
    host:BD_HOST,
    database:BD_DATABASE,
    user:BD_USER,
    password:BD_PASSWORD,
    port:BD_PORT,
    // Conexión cifrada para TiDB Cloud (solo si BD_SSL=true)
    ssl: BD_SSL ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
    waitForConnections:true,
    connectionLimit:5,
    enableKeepAlive:true
});
