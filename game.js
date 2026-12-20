const DURASI = 120; // detik

// tampil: lama tikus terlihat dalam milidetik, dari yang tercepat sampai yang terlama.
const LEVEL = {
    mudah: { lubang: 6, tampil: [500, 1500], tempo: 120, nada: MAYOR },
    sedang: { lubang: 6, tampil: [300, 1000], tempo: 145, nada: MAYOR },
    sulit: { lubang: 8, tampil: [250, 600], tempo: 175, nada: MINOR },
};

const menu = document.querySelector('#menu');
const permainan = document.querySelector('#permainan');
const lapangan = document.querySelector('.lapangan');
const contohLubang = document.querySelector('#contohLubang');
const papanWaktu = document.querySelector('#waktu');
const papanSkor = document.querySelector('#skor');
const tombolSuara = document.querySelector('#suara');
const hasil = document.querySelector('#hasil');

let nama;
let skor;
let akhir;
let pewaktu;
let giliran;
let lubangAktif;

function bacaRekor(nama) {
    return Number(localStorage.getItem(`rekor-${nama}`));
}

function mulai(pilihan) {
    nama = pilihan;
    skor = 0;
    papanSkor.textContent = skor;
    document.body.dataset.level = nama;
    lapangan.replaceChildren(...Array.from({ length: LEVEL[nama].lubang }, () => contohLubang.content.cloneNode(true)));
    menu.hidden = true;
    permainan.hidden = false;

    akhir = performance.now() + DURASI * 1000;
    pewaktu = setInterval(perbaruiWaktu, 200);
    perbaruiWaktu();
    munculkanTikus();
    mulaiMusik(LEVEL[nama].tempo, LEVEL[nama].nada);
}

function perbaruiWaktu() {
    const sisa = Math.max(0, Math.ceil((akhir - performance.now()) / 1000));
    papanWaktu.textContent = `${Math.floor(sisa / 60)}:${String(sisa % 60).padStart(2, '0')}`;
    if (sisa === 0) selesai();
}

function munculkanTikus() {
    lubangAktif?.classList.remove('muncul', 'kena');
    const calon = [...lapangan.children].filter((lubang) => lubang !== lubangAktif);
    lubangAktif = calon[Math.floor(Math.random() * calon.length)];
    lubangAktif.classList.add('muncul');

    const [min, max] = LEVEL[nama].tampil;
    giliran = setTimeout(munculkanTikus, min + Math.random() * (max - min));
}

function pukul(lubang) {
    if (!lubang?.classList.contains('muncul')) return;
    skor++;
    papanSkor.textContent = skor;
    lubang.classList.replace('muncul', 'kena');
    bunyiPukul();
    clearTimeout(giliran);
    giliran = setTimeout(munculkanTikus, 250);
}

function hentikan() {
    clearInterval(pewaktu);
    clearTimeout(giliran);
    lubangAktif.classList.remove('muncul', 'kena');
    hentikanMusik();
}

function selesai() {
    hentikan();
    const rekor = bacaRekor(nama);
    if (skor > rekor) localStorage.setItem(`rekor-${nama}`, skor);
    document.querySelector('#skorAkhir').textContent = skor;
    document.querySelector('#rekor').textContent = skor > rekor ? 'Rekor baru!' : `Rekor kamu ${rekor}`;
    hasil.returnValue = 'menu';
    hasil.showModal();
}

function tampilkanMenu() {
    permainan.hidden = true;
    menu.hidden = false;
    delete document.body.dataset.level;
    for (const tombol of menu.querySelectorAll('button')) {
        const rekor = bacaRekor(tombol.dataset.level);
        tombol.querySelector('small').textContent = rekor ? `Rekor ${rekor}` : '';
    }
}

for (const tombol of menu.querySelectorAll('button')) {
    tombol.addEventListener('click', () => mulai(tombol.dataset.level));
}

lapangan.addEventListener('pointerdown', (event) => pukul(event.target.closest('.lubang')));

document.querySelector('#berhenti').addEventListener('click', () => {
    hentikan();
    tampilkanMenu();
});

tombolSuara.addEventListener('click', () => {
    const nyala = tombolSuara.getAttribute('aria-pressed') === 'false';
    tombolSuara.setAttribute('aria-pressed', nyala);
    aturSuara(nyala);
});

hasil.addEventListener('close', () => {
    if (hasil.returnValue === 'ulang') mulai(nama);
    else tampilkanMenu();
});

tampilkanMenu();
