import express  from "express";
import Jugador  from "../models/Jugador.js";
import requiereSesion from "../middleware/requiereSesion.js";
const router = express.Router();
router.use(requiereSesion);
router.post('/deposito', async (req, res) => {
    try{
        const {monto} = req.body || {};
        if(typeof monto !== 'number' || !Number.isInteger(monto) || monto<=0 || monto >1000000){
            return res.status(400).json({error: 'El monto debe ser un numero entero entre 1 y 1.000.000'});
        }
        const jugador = await Jugador.findByIdAndUpdate(
            req.session.jugadorId,
            {$inc: {saldo: monto}},
            {returnDocument: 'after'}
        );
        if(!jugador){
            return res.status(404).json({error: 'Jugador no existe'});
        }
        return res.status(200).json({saldo: jugador.saldo});
    }
    catch(error){
        console.error('Error en el deposito:', error);
        return res.status(500).json({error: 'Error interno'});
    }
});
export default router;