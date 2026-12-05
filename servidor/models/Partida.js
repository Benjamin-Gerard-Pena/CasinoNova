import mongoose from "mongoose";
const partidaSchema = new mongoose.Schema({
    jugador: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Jugador",
        required: true
    },
    juegoId: {
        type: String,
        required: true,
        enum: ['dino', 'slots', 'ruleta', 'blackjack']
    },
    apuesta: {
        type: Number,
        required: true,
        min: 1
    },
    multiplicador: {
        type: Number,
        required: true,
        min: 0
    },
    premio: {
        type: Number,
        required: true,
        min: 0
    },
    resultado: {
        type: String,
        required: true,
        enum: ['GANADO', 'PERDIDO', 'EMPATE']
    },
    saldoPosterior: {
        type: Number,
        required: true,
        min: 0
    },
    numero:{
      type: Number,
      min: 0,
      max: 36
    },
    color:{
        type: String,
        enum: ['rojo', 'negro', 'verde']
    },
    crashPoint:{
      type: Number,
      min: 1,
    },
    comentario: {
        type: String,
        default: '',
        maxLength: 200,
        trim: true,
    },
    oculta: {
        type: Boolean,
        default: false,
    },
    fecha: {
        type: Date,
        default: Date.now
    }
},{
    collection: 'partidas',
    timestamps: true
});
const Partida = mongoose.model("Partida", partidaSchema);
export default Partida;