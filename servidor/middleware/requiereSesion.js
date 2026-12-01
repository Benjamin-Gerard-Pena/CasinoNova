export default function requiereSesion(req, res, next) {
    if (!req.session || !req.session.jugadorId) {
        return res.status(401).json({error:'Debes iniciar sesion'});
    }
    next();
}