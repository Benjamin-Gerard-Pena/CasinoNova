import dotenv from 'dotenv';
import dns from 'node:dns';
import path from 'node:path';
dotenv.config();

// En algunos PC con Windows, Node no lee bien el DNS del sistema y falla con
// "querySrv ECONNREFUSED". Si DNS_SERVERS viene en el .env, se usan esos servidores.
if (process.env.DNS_SERVERS) {
    dns.setServers(process.env.DNS_SERVERS.split(','));
}
import session from 'express-session';
import mongoStore from 'connect-mongo';
import express from 'express';
import cors from 'cors';
import conectarDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import jugadorRoutes from "./routes/jugador.js";
import partidasRoutes from "./routes/partidas.js";

const app = express();
const PORT = process.env.PORT || 3000;
const esProduccion = process.env.NODE_ENV ==='production';

if(esProduccion){
    app.set('trust proxy', 1);
}
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: mongoStore.create({mongoUrl:process.env.MONGO_URI}),
    cookie: {
        httpOnly: true,
        sameSite: esProduccion ? 'none': 'lax',
        secure: esProduccion
    }
}));
app.use('/api/auth', authRoutes);
app.use('/api/jugador', jugadorRoutes);
app.use('/api/partidas', partidasRoutes);
if (esProduccion){
    const carpetaClientes = path.join(import.meta.dirname, '../cliente/dist');
    app.use(express.static(carpetaClientes));
    app.use((req,res,next)=>{
        if (req.method === 'GET' && !req.path.startsWith('/api')){
            return res.sendFile(path.join(carpetaClientes, 'index.html'));
        }
        next();
    });
}
app.use((err, req, res, next) => {
    // Si el body no es un JSON válido, es un error del cliente (400), no del servidor.
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({error: 'El cuerpo de la petición no es un JSON válido'});
    }
    console.error('Error inesperado', err);
    res.status(500).json({error: 'Error interno'});
});
async function iniciar(){
    await conectarDB();
    app.listen(PORT, () => {
        console.log(`servidor corriendo en localhost ${PORT}`);
    })
}
iniciar();