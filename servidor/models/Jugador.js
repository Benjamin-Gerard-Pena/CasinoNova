import mongoose from "mongoose";
const jugadorSchema = new mongoose.Schema({
    usuario: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 20
    },
    contrasena: {
        type: String,
        required: true,
        select: false
    },
    saldo: {
        type: Number,
        default: 100000,
        min: 0,
    }
},{
    collection: 'jugadores',
        timestamps : true
});
const jugador  = mongoose.model('Jugador', jugadorSchema);
export default jugador;