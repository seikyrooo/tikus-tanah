const MAYOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];

// Not angka, satu karakter satu not seperdelapan: 1 = do, 8 = do tinggi, titik = diam.
const MELODI = '1.35.3.5' + '6.65.3..' + '4.46.4.6' + '5.54.2..' + '1.35.3.5' + '8.86.5..' + '6.4.5.7.' + '8...8...';
const BAS = '1...5...' + '6...3...' + '4...1...' + '5...2...' + '1...5...' + '6...3...' + '4...5...' + '1...1...';

let audio;
let suara;
let musik;
let penjadwal;

function bunyikan(tujuan, gelombang, volume, frekuensi, mulai, lama) {
    const nada = new OscillatorNode(audio, { type: gelombang, frequency: frekuensi });
    const redam = new GainNode(audio);
    redam.gain.setValueAtTime(volume, mulai);
    redam.gain.exponentialRampToValueAtTime(0.001, mulai + lama);
    nada.connect(redam).connect(tujuan);
    nada.start(mulai);
    nada.stop(mulai + lama);
    return nada;
}

function mulaiMusik(tempo, nada) {
    if (!audio) {
        audio = new AudioContext();
        suara = new GainNode(audio);
        suara.connect(audio.destination);
    }
    musik = new GainNode(audio);
    musik.connect(suara);

    const seperdelapan = 30 / tempo;
    let ke = 0;
    let waktu = audio.currentTime + 0.1;

    const frekuensi = (angka, oktaf) => {
        const i = angka - 1;
        return 261.63 * 2 ** (nada[i % 7] / 12 + Math.floor(i / 7) + oktaf);
    };

    // Not dijadwalkan sedikit lebih awal, karena setInterval tidak cukup tepat untuk irama.
    const jadwalkan = () => {
        while (waktu < audio.currentTime + 0.3) {
            if (MELODI[ke] !== '.') bunyikan(musik, 'square', 0.05, frekuensi(MELODI[ke], 1), waktu, seperdelapan * 1.5);
            if (BAS[ke] !== '.') bunyikan(musik, 'triangle', 0.2, frekuensi(BAS[ke], -1), waktu, seperdelapan * 4);
            ke = (ke + 1) % MELODI.length;
            waktu += seperdelapan;
        }
    };
    jadwalkan();
    penjadwal = setInterval(jadwalkan, 100);
}

function hentikanMusik() {
    clearInterval(penjadwal);
    musik.disconnect();
}

function bunyiPukul() {
    const sekarang = audio.currentTime;
    bunyikan(suara, 'square', 0.15, 500, sekarang, 0.15).frequency.exponentialRampToValueAtTime(90, sekarang + 0.12);
}

function aturSuara(nyala) {
    suara.gain.value = nyala ? 1 : 0;
}

document.addEventListener('visibilitychange', () => {
    if (!audio) return;
    if (document.hidden) audio.suspend();
    else audio.resume();
});
