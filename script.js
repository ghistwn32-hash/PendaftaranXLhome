// GANTI dengan nomor WhatsApp Anda, format 62 (contoh: 6281234567890)
const NOMOR_SALES = "6282117507462";

// Ubah harga/promo di sini. [kecepatan, perangkat, harga, harga + PPN, harga sebelum promo]
const PAKET = [
  ["250 Mbps", 10, 229000, 254190, 289000],
  ["300 Mbps", 12, 239000, 265290, 319000],
  ["400 Mbps", 14, 299000, 331890, 399000],
  ["500 Mbps", 16, 399000, 442890, 569000],
  ["1 Gbps",   20, 899000, 997890, 1199000],
];

// [nama, harga sebelum PPN, harga + PPN, keterangan]
const FWA = [
  ["FWA 100 Mbps Bulanan", 219000, 243090, "per bulan"],
  ["FWA 50 Mbps Bayar 3 Dapat 4", 650000, 721500, "untuk 4 bulan"],
  ["FWA 100 Mbps Bayar 3 Dapat 4", 790000, 876900, "untuk 4 bulan"],
];
// [nama, jumlah channel, tambahan per bulan]
const TV = [["TV Lite", 30, 40000], ["TV Xtra", 80, 70000], ["TV Ultimate", 107, 110000]];

const $ = id => document.getElementById(id);
const rp = n => "Rp" + n.toLocaleString("id-ID");
const form = $("form");
let titik = "";

$("daftarPaket").innerHTML = PAKET.map(([s, d, h, ppn, lama], i) => `
  <article class="card">
    <h3>${s}</h3>
    <p>Hingga ${d} perangkat</p>
    <p><s>${rp(lama)}</s><br><span class="harga">${rp(h)}</span>/bulan</p>
    <p>Setelah PPN ${rp(ppn)}</p>
    <p>Promo terbatas, gratis instalasi${i < 3 ? ", kecepatan dengan Speed Booster" : ""}</p>
    <a class="btn" href="#daftar" data-i="${i}">Pilih ${s}</a>
  </article>`).join("");

$("pilihPaket").innerHTML = '<option value="">Belum tahu, minta saran</option>' +
  PAKET.map(p => `<option value="${p[0]}">${p[0]} (${rp(p[2])} + PPN)</option>`).join("");

$("pilihPaket").insertAdjacentHTML("beforeend",
  FWA.map(p => `<option value="${p[0]}">${p[0]} (${rp(p[1])} + PPN)</option>`).join(""));
$("daftarFwa").innerHTML = FWA.map(([n, h, ppn, per]) => `
  <article class="card"><h3 class="judul">${n}</h3>
    <p><span class="harga">${rp(h)}</span> ${per}</p><p>Setelah PPN ${rp(ppn)}</p>
    <a class="btn" href="#daftar" data-fwa="${n}">Pilih paket ini</a></article>`).join("");

$("pilihTv").innerHTML = '<option value="">Tanpa TV</option>' +
  TV.map(t => `<option value="${t[0]}">${t[0]} (+${rp(t[2])}/bulan)</option>`).join("");
$("daftarTv").innerHTML = TV.map(([n, c, h]) => `
  <article class="card"><h3>${n}</h3><p>${c} channel TV</p>
    <p><span class="harga">+${rp(h)}</span>/bulan</p>
    <a class="btn" href="#daftar" data-tv="${n}">Tambah ${n}</a></article>`).join("");

// Add-On TV hanya untuk fiber
function aturTv() {
  const fwa = $("pilihPaket").value.startsWith("FWA");
  $("pilihTv").disabled = fwa;
  if (fwa) $("pilihTv").value = "";
}
$("pilihPaket").addEventListener("change", aturTv);
$("daftarFwa").addEventListener("click", e => {
  if (e.target.dataset.fwa) { $("pilihPaket").value = e.target.dataset.fwa; aturTv(); }
});
$("daftarTv").addEventListener("click", e => {
  if (!e.target.dataset.tv) return;
  if ($("pilihPaket").value.startsWith("FWA")) $("pilihPaket").value = "";
  aturTv();
  $("pilihTv").value = e.target.dataset.tv;
});

function sarankan() {
  const n = +$("perangkat").value;
  const i = PAKET.findIndex(p => n <= p[1]);
  $("jumlah").textContent = n;
  $("saran").textContent = `Saran kami: paket ${PAKET[i][0]}.`;
  document.querySelectorAll("#daftarPaket .card").forEach((c, x) => c.classList.toggle("pas", x === i));
}
$("perangkat").addEventListener("input", sarankan);
sarankan();

$("daftarPaket").addEventListener("click", e => {
  const i = e.target.dataset.i;
  if (i !== undefined) { $("pilihPaket").value = PAKET[i][0]; aturTv(); }
});

$("lokasi").addEventListener("click", () => {
  if (!navigator.geolocation) return $("status").textContent = "Lokasi tidak didukung. Tulis alamat lengkap saja.";
  navigator.geolocation.getCurrentPosition(
    p => {
      titik = `https://maps.google.com/?q=${p.coords.latitude},${p.coords.longitude}`;
      $("lokasi").textContent = "Titik lokasi ditambahkan";
    },
    () => $("status").textContent = "Lokasi tidak bisa diambil. Tulis alamat lengkap saja.");
});

form.addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  let wa = d.wa.replace(/\D/g, "");
  if (wa.startsWith("0")) wa = "62" + wa.slice(1);
  if (!/^628\d{7,12}$/.test(wa)) return $("status").textContent = "Nomor WhatsApp belum benar. Contoh: 081234567890.";
  if (!d.nama.trim() || !d.alamat.trim() || !d.kota.trim()) return $("status").textContent = "Isi nama, kota, dan alamat.";
  if (!NOMOR_SALES) return $("status").textContent = "Nomor sales belum diatur di script.js.";

  const judul = e.submitter?.value === "coverage" ? "CEK COVERAGE XL HOME" : "PENDAFTARAN XL HOME";
  const pesan = [judul, "",
    `Nama: ${d.nama.trim()}`, `WhatsApp: ${wa}`, `Kab/Kota: ${d.kota.trim()}`,
    `Alamat: ${d.alamat.trim()}`, `Paket: ${d.paket || "Minta saran"}`,
    d.tv && `Add-On TV: ${d.tv}`,
    titik && `Lokasi: ${titik}`].filter(x => x).join("\n");
  const url = `https://wa.me/6282117507462?text=${encodeURIComponent(pesan)}`;

  $("status").innerHTML = `Tekan kirim di WhatsApp untuk menyelesaikan. <a href="${url}">Buka WhatsApp</a>`;
  window.location.href = url;
});
