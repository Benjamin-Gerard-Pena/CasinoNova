import dotenv from 'dotenv';
dotenv.config();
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
app.use((err, req, res, next) => {
    console.error('Error inseperado', err);
    res.status(500).json({error: 'Error interno'});
});
async function iniciar(){
    await conectarDB();
    app.listen(PORT, () => {
        console.log(`servidor corriendo en localhost ${PORT}`);
    })
}
iniciar();