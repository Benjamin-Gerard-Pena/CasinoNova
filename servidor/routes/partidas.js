import express from 'express';
import mongoose from 'mongoose';
import Jugador from '../models/Jugador.js';
import Partida from '../models/Partida.js';
import requiereSesion from '../middleware/requiereSesion.js';
import { JUEGOS, sortearRuleta, sortearDino, sortearSlots, sortearCrashPointDino} from '../config/juegos.js';
import { crearMazo, puntos, esBlackjack, decidir } from '../config/blackjack.js';
const router = express.Router();
router.use(requiereSesion);
// Termina la mano de Blackjack guardada en la sesión: decide quién gana,
// paga el premio, guarda la partida y responde con las dos manos completas.
// La usan /blackjack/iniciar, /blackjack/pedir y /blackjack/plantarse.
async function finalizarBlackjack(req, res) {
    try {
        const activo = req.session.blackjackActivo;
        delete req.session.blackjackActivo;

        const decision = decidir(activo.jugador, activo.casa);
        const premio = Math.round(activo.apuesta * decision.multiplicador);
        let resultado = 'PERDIDO';
        if (premio > activo.apuesta) resultado = 'GANADO';
        else if (premio === activo.apuesta) resultado = 'EMPATE';

        // La apuesta ya se descontó en /blackjack/iniciar; aquí solo se suma el premio.
        let jugador;
        if (premio > 0) {
            jugador = await Jugador.findByIdAndUpdate(
                req.session.jugadorId,
                {$inc: {saldo: premio}},
                {returnDocument: 'after'}
            );
        } else {
            jugador = await Jugador.findById(req.session.jugadorId);
        }

        const partida = await Partida.create({
            jugador: req.session.jugadorId,
            juegoId: 'blackjack',
            apuesta: activo.apuesta,
            multiplicador: decision.multiplicador,
            premio: premio,
            resultado: resultado,
            saldoPosterior: jugador.saldo
        });
        return res.status(201).json({
            partida: partida,
            saldo: jugador.saldo,
            manoJugador: activo.jugador,
            manoCasa: activo.casa,
            puntosJugador: puntos(activo.jugador),
            puntosCasa: puntos(activo.casa),
            mensaje: decision.mensaje
        });
    } catch (error) {
        console.error('Error al finalizar Blackjack:', error);
        return res.status(500).json({error: 'Error interno'});
    }
}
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
            {returnDocument: 'after'}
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
        // Si ya hay una partida sin terminar, no se deja empezar otra (se perdería la primera apuesta).
        if (req.session.dinoActivo) {
            return res.status(400).json({error: 'Ya tienes una partida de Dino en juego'});
        }
        const jugador = await Jugador.findOneAndUpdate(
            {_id: req.session.jugadorId, saldo: {$gte: apuesta}},
            {$inc: {saldo: -apuesta}},
            {returnDocument: 'after'}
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
                { returnDocument: 'after' }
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
router.post('/blackjack/iniciar', async (req, res) => {
    try {
        const {apuesta} = req.body || {};
        const reglas = JUEGOS.blackjack;
        if (typeof apuesta !== 'number' || !Number.isInteger(apuesta) || apuesta > reglas.maxBet || apuesta < reglas.minBet) {
            return res.status(400).json({error: `La apuesta debe ser un número entero entre ${reglas.minBet} y ${reglas.maxBet}`});
        }
        // Si ya hay una mano sin terminar, no se deja empezar otra (se perdería la primera apuesta).
        if (req.session.blackjackActivo) {
            return res.status(400).json({error: 'Ya tienes una mano en juego'});
        }
        const jugador = await Jugador.findOneAndUpdate(
            {_id: req.session.jugadorId, saldo: {$gte: apuesta}},
            {$inc: {saldo: -apuesta}},
            {returnDocument: 'after'}
        );
        if (!jugador) {
            return res.status(400).json({error: 'Saldo insuficiente'});
        }

        // El mazo y las manos quedan en la sesión: el cliente nunca ve el mazo.
        const mazo = crearMazo();
        const manoJugador = [mazo.pop(), mazo.pop()];
        const manoCasa = [mazo.pop(), mazo.pop()];
        req.session.blackjackActivo = {
            apuesta: apuesta,
            mazo: mazo,
            jugador: manoJugador,
            casa: manoCasa
        };

        // Si alguien tiene Blackjack con las 2 primeras cartas, la mano termina altiro.
        if (esBlackjack(manoJugador) || esBlackjack(manoCasa)) {
            return finalizarBlackjack(req, res);
        }

        // Solo se envía la primera carta de la casa; la segunda va boca abajo.
        return res.status(200).json({
            saldo: jugador.saldo,
            manoJugador: manoJugador,
            puntosJugador: puntos(manoJugador),
            cartaCasa: manoCasa[0]
        });
    } catch (error) {
        console.error('Error al iniciar Blackjack:', error);
        return res.status(500).json({error: 'Error interno'});
    }
});
router.post('/blackjack/pedir', async (req, res) => {
    try {
        const activo = req.session.blackjackActivo;
        if (!activo) {
            return res.status(400).json({error: 'No hay una mano de Blackjack activa'});
        }
        activo.jugador.push(activo.mazo.pop());

        // Si se pasa de 21 pierde altiro, sin que juegue la casa.
        if (puntos(activo.jugador) > 21) {
            return finalizarBlackjack(req, res);
        }
        return res.status(200).json({
            manoJugador: activo.jugador,
            puntosJugador: puntos(activo.jugador),
            cartaCasa: activo.casa[0]
        });
    } catch (error) {
        console.error('Error al pedir carta en Blackjack:', error);
        return res.status(500).json({error: 'Error interno'});
    }
});
router.post('/blackjack/plantarse', async (req, res) => {
    try {
        const activo = req.session.blackjackActivo;
        if (!activo) {
            return res.status(400).json({error: 'No hay una mano de Blackjack activa'});
        }
        // La casa pide carta hasta tener 17 o más.
        while (puntos(activo.casa) < 17) {
            activo.casa.push(activo.mazo.pop());
        }
        return finalizarBlackjack(req, res);
    } catch (error) {
        console.error('Error al plantarse en Blackjack:', error);
        return res.status(500).json({error: 'Error interno'});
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