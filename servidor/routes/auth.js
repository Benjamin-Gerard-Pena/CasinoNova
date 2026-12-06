import express from 'express';
import bcrypt from 'bcrypt';
import Jugador from '../models/Jugador.js';
import requiereSesion from '../middleware/requiereSesion.js';
const router = express.Router();
router.post('/registro', async (req, res) => {
    try {
        const { usuario, contrasena } = req.body;
        if (typeof usuario !== 'string' || usuario.length < 3 || usuario.length > 20 || /\s/.test(usuario)) {
            return res.status(400).json({ error: 'El usuario debe tener entre 3 y 20 caracteres, sin espacios' });
        }
        if (typeof contrasena !== 'string' || contrasena.length < 6 || contrasena.length > 16) {
            return res.status(400).json({ error: 'La contraseña debe tener entre 6 y 16 caracteres' });
        }
        const existe = await Jugador.findOne({ usuario });
        if (existe) {
            return res.status(409).json({ error: 'Ese usuario ya existe' });
        }
        const hash = await bcrypt.hash(contrasena, 10);
        const jugador = await Jugador.create({
            usuario,
            contrasena: hash
        });
        return res.status(201).json({
            usuario: {
                _id: jugador._id,
                usuario: jugador.usuario,
                saldo: jugador.saldo
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ error: 'Ese usuario ya existe' });
        }
        console.error('Error en registro:', error);
        return res.status(500).json({ error: 'Error interno' });
    }
});
router.post('/login', async (req, res) => {
    try {
        const { usuario, contrasena } = req.body;
        if (typeof usuario !== 'string' || usuario.trim().length < 3 || /\s/.test(usuario.trim())) {
            return res.status(400).json({ error: 'Usuario inválido' });
        }
        if (typeof contrasena !== 'string' || contrasena.length < 6) {
            return res.status(400).json({ error: 'Contraseña inválida' });
        }
        const jugador = await Jugador.findOne({ usuario: usuario.trim() }).select('+contrasena');
        if (!jugador) {
            return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
        }
        const coincide = await bcrypt.compare(contrasena, jugador.contrasena);
        if (!coincide) {
            return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
        }
        req.session.jugadorId = jugador._id.toString();
        return res.status(200).json({
            usuario: {
                _id: jugador._id,
                usuario: jugador.usuario,
                saldo: jugador.saldo
            }
        });
    } catch (error) {
        console.error('Error en login:', error);
        return res.status(500).json({ error: 'Error interno' });
    }
});
router.get('/me', requiereSesion, async (req, res) => {
    try {
        const jugador = await Jugador.findById(req.session.jugadorId);
        if (!jugador) {
            return res.status(401).json({ error: 'Sesión inválida' });
        }
        return res.status(200).json({
            usuario: {
                _id: jugador._id,
                usuario: jugador.usuario,
                saldo: jugador.saldo
            }
        });
    } catch (error) {
        console.error('Error en /me:', error);
        return res.status(500).json({ error: 'Error interno' });
    }
});
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Error en logout:', err);
            return res.status(500).json({ error: 'Error interno' });
        }
        res.clearCookie('connect.sid');
        return res.status(204).end();
    });
});
export default router;