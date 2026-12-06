export const JUEGOS = {
    ruleta: { minBet: 1000, maxBet: 500000, maxMult: 36 },
    blackjack: { minBet: 1000, maxBet: 750000, maxMult: 2.5 },
    slots: { minBet: 5000, maxBet: 300000, maxMult: 6600 },
    dino: { minBet: 2500, maxBet: 600000, maxMult: 100 }
};
//ruleta
const ROJOS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export function sortearRuleta(apuesta, eleccion){
    const esColor = eleccion === 'rojo' || eleccion === 'negro';
    const esNumero = typeof eleccion === 'number' && Number.isInteger(eleccion) && eleccion >= 0 && eleccion <= 36;
    if(!esColor && !esNumero) {
        return {error: 'la eleccion debe ser "rojo" o "negro" o un numero del 0 al 36'};
    }
    const numero = Math.floor(Math.random() * 37);
    const color = numero === 0 ? 'verde' : (ROJOS.has(numero) ? 'rojo': 'negro');
    let multiplicador = 0;
    if(esColor && eleccion === color) multiplicador = 2;
    else if(esNumero && eleccion === numero) multiplicador = 36;
    const premio = Math.round(apuesta * multiplicador);
    return {
        multiplicador,
    premio,
    guardar: {numero, color},
    extra: {numero, color}
    };
}
//dino
//dino
export function sortearCrashPointDino() {
    const r = Math.random();
    const raw = Math.max(1.0, Math.min(100, 0.97 / (1 - r)));
    return Math.floor(raw * 100) / 100;
}
export function sortearDino(apuesta, eleccion) {
    if (typeof eleccion !== 'number' || !Number.isFinite(eleccion) || eleccion < 1.01 || eleccion > 100) {
        return { error: 'El multiplicador debe ser entre 1.01 a 100' };
    }
    const objetivo = Math.round(eleccion * 100) / 100;
    const crashPoint = sortearCrashPointDino();
    const multiplicador = objetivo <= crashPoint ? objetivo : 0;
    const premio = Math.round(apuesta * multiplicador);
    return {
        multiplicador,
        premio,
        guardar: { crashPoint },
        extra: { crashPoint }
    };
}
//slots
const SLOTS_SYMS = [ //tuve que pedirle esto a la IA por los emojis xdd
    { s: '🍒', w: 6, p: { 2: 3, 3: 16, 4: 66, 5: 330 } },
    { s: '🍋', w: 6, p: { 3: 16, 4: 66, 5: 330 } },
    { s: '🍊', w: 5, p: { 3: 26, 4: 99, 5: 495 } },
    { s: '🍎', w: 5, p: { 3: 26, 4: 99, 5: 495 } },
    { s: '🍉', w: 4, p: { 3: 40, 4: 165, 5: 825 } },
    { s: '🍍', w: 4, p: { 3: 50, 4: 198, 5: 990 } },
    { s: '🍇', w: 3, p: { 3: 66, 4: 330, 5: 1650 } },
    { s: '7', w: 2, p: { 3: 165, 4: 825, 5: 6600 } }
];
const SLOTS_LINES = [
    [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2],
    [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2],
    [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1]
];
const SLOTS_POOL = SLOTS_SYMS.flatMap((x) => Array(x.w).fill(x.s));
const LINEAS_VALIDAS = [1, 3, 5, 9];
function simboloAzar() {
    return SLOTS_POOL[Math.floor(Math.random() * SLOTS_POOL.length)];
}
export function sortearSlots(apuesta, eleccion){
    const lineas = eleccion === undefined || eleccion === null ? 9 : eleccion;
    if (!LINEAS_VALIDAS.includes(lineas)) {
        return { error: 'En slots la elección de líneas debe ser 1, 3, 5 o 9' };
    }
    const grid = Array.from({ length: 5 }, () => [simboloAzar(), simboloAzar(), simboloAzar()]);
    const apuestaPorLinea = apuesta / lineas;
    let premio = 0;
    const lineasGanadoras = [];
    for (let i = 0; i < lineas; i++){
        const linea = SLOTS_LINES[i];
        const primero = grid[0][linea[0]];
        let iguales = 1;
        while (iguales < 5 && grid[iguales][linea[iguales]] === primero)
        iguales++;

        const symData = SLOTS_SYMS.find((x) => x.s === primero);
        const pago = symData.p[iguales];
        if (pago){
            premio += Math.round(pago * apuestaPorLinea);
            lineasGanadoras.push(i);
        }
    }
    const multiplicador = Number((premio / apuesta).toFixed(2));
    return {
        multiplicador,
        premio,
        guardar: {},
        extra: { grid, lineas, lineasGanadoras }
    };
}