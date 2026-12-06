import express from 'express';
import mongoose from 'mongoose';
import Jugador from '../models/Jugador.js';
import Partida from '../models/Partida.js';
import requiereSesion from '../middleware/requiereSesion.js';
import { JUEGOS, sortearRuleta, sortearDino, sortearSlots, sortearCrashPointDino} from '../config/juegos.js';
const router = express.Router();
router.use(requiereSesion);
router.post('/', async (req, res) => {
    try {
        const {juegoId, apuesta, eleccion} = req.body || {};
        const reglas = JUEGOS[juegoId];
        if (!reglas || juegoId === 'blackjack') {
            return res.status(400).json({error: 'juego no disponible'})
        }
        if (typeof apuesta !== 'number' || !Number.isInteger(apuesta) || apuesta < reglas.minBet || apuesta > reglas.maxBet) {
            return res.status(400).json({error: `La apuesta debe ser un número entero entre ${reglas.minBet} y ${reglas.maxBet}`});
        }
        let sorteo;
        if (juegoId === 'ruleta') sorteo = sortearRuleta(apuesta, eleccion);
        else if (juegoId === 'dino') sorteo = sortearDino(apuesta, eleccion);
        else if (juegoId === 'slots') sorteo = sortearSlots(apuesta, eleccion);

        if (sorteo.error) {
            return res.status(400).json({error: sorteo.error});
        }
        const {multiplicador, premio, guardar, extra} = sorteo;
        let resultado = 'PERDIDO';
        if (premio > apuesta) resultado = 'GANADO';
        else if (premio === apuesta) resultado = 'EMPATE';

        const jugador = await Jugador.findOneAndUpdate(
            {_id: req.session.jugadorId, saldo: {$gte: apuesta}},
            {$inc: {saldo: premio - apuesta}},
            {new: true}
        );
        if (!jugador) {
            return res.status(400).json({error: 'Saldo insuficiente'});
        }
        const partida = await Partida.create({
            jugador: req.session.jugadorId,
            juegoId,
            apuesta,
            multiplicador,
            premio,
            resultado,
            saldoPosterior: jugador.saldo,
            ...guardar
        });
        return res.status(201).json({partida, saldo: jugador.saldo, ...extra});
    } catch (error) {
        console.error('Error al crear partida', error);
        return res.status(500).json({error: 'Error interno'});
    }
});
router.get('/', async (req, res) => {
    try {
        const partidas = await Partida.find({
            jugador: req.session.jugadorId,
            oculta: false
        })
            .sort({ fecha: -1, createdAt: -1 })
            .limit(50);
        return res.status(200).json({ partidas });
    } catch (error) {
        console.error('Error al listar partidas:', error);
        return res.status(500).json({ error: 'Error interno' });
    }
});
router.post('/dino/iniciar', async (req, res) => {
    try {
        const {apuesta} = req.body || {};
        const reglas = JUEGOS.dino;
        if (typeof apuesta !== 'number' || !Number.isInteger(apuesta) || apuesta > reglas.maxBet || apuesta < reglas.minBet) {
            return res.status(400).json({error: `La apuesta debe ser un número entero entre ${reglas.minBet} y ${reglas.maxBet}`});
        }
        const jugador = await Jugador.findOneAndUpdate(
            {_id: req.session.jugadorId, saldo: {$gte: apuesta}},
            {$inc: {saldo: -apuesta}},
            {new: true}
        );
        if (!jugador) {
            return res.status(400).json({error: 'Saldo insuficiente'});

        }
        const crashPoint = sortearCrashPointDino();
        req.session.dinoActivo = {apuesta, crashPoint};
        return res.status(200).json({saldo: jugador.saldo, crashPoint});
    }catch(error){
            console.error('Error al iniciar Dino', error);
            return res.status(500).json({error: 'Error interno'});
        }
});
router.post('/dino/finalizar', async (req, res) => {
    try {
        const activo = req.session.dinoActivo;
        if (!activo) {
            return res.status(400).json({ error: 'No hay una partida de Dino activa' });
        }
        delete req.session.dinoActivo;
        const { retiro } = req.body || {};
        const retiroValido =
            typeof retiro === 'number' &&
            Number.isFinite(retiro) &&
            retiro >= 0.5 &&
            retiro <= activo.crashPoint;
        const multiplicador = retiroValido ? Math.round(retiro * 100) / 100 : 0;
        const premio = Math.round(activo.apuesta * multiplicador);
        let resultado = 'PERDIDO';
        if (premio > activo.apuesta) resultado = 'GANADO';
        else if (premio === activo.apuesta) resultado = 'EMPATE';
        const jugador = premio > 0
            ? await Jugador.findByIdAndUpdate(
                req.session.jugadorId,
                { $inc: { saldo: premio } },
                { new: true }
            )
            : await Jugador.findById(req.session.jugadorId);
        const partida = await Partida.create({
            jugador: req.session.jugadorId,
            juegoId: 'dino',
            apuesta: activo.apuesta,
            multiplicador,
            premio,
            resultado,
            saldoPosterior: jugador.saldo,
            crashPoint: activo.crashPoint
        });
        return res.status(201).json({ partida, saldo: jugador.saldo, crashPoint: activo.crashPoint });
    } catch (error) {
        console.error('Error al finalizar Dino:', error);
        return res.status(500).json({ error: 'Error interno' });
    }
});
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: 'ID de partida inválido' });
        }
        const partida = await Partida.findOne({ _id: id, oculta: false });
        if (!partida) {
            return res.status(404).json({ error: 'Partida no encontrada' });
        }
        if (partida.jugador.toString() !== req.session.jugadorId) {
            return res.status(403).json({ error: 'No tienes permiso para ver esta partida' });
        }
        return res.status(200).json({ partida });
    } catch (error) {
        console.error('Error al obtener partida:', error);
        return res.status(500).json({ error: 'Error interno' });
    }
});
router.patch('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { comentario } = req.body;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: 'ID de partida inválido' });
        }
        if (typeof comentario !== 'string' || comentario.trim().length > 200) {
            return res.status(400).json({ error: 'El comentario debe tener máximo 200 caracteres' });
        }
        const partida = await Partida.findOne({ _id: id, oculta: false });
        if (!partida) {
            return res.status(404).json({ error: 'Partida no encontrada' });
        }
        if (partida.jugador.toString() !== req.session.jugadorId) {
            return res.status(403).json({ error: 'No tienes permiso para editar esta partida' });
        }
        partida.comentario = comentario.trim();
        await partida.save();
        return res.status(200).json({ partida });
    } catch (error) {
        console.error('Error al editar partida:', error);
        return res.status(500).json({ error: 'Error interno' });
    }
});
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: 'ID de partida inválido' });
        }
        const partida = await Partida.findOne({ _id: id, oculta: false });
        if (!partida) {
            return res.status(404).json({ error: 'Partida no encontrada' });
        }
        if (partida.jugador.toString() !== req.session.jugadorId) {
            return res.status(403).json({ error: 'No tienes permiso para eliminar esta partida' });
        }
        partida.oculta = true;
        await partida.save();
        return res.status(204).end();
    } catch (error) {
        console.error('Error al eliminar partida:', error);
        return res.status(500).json({ error: 'Error interno' });
    }
});
export default router;