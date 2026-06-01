// ==========================================
// 1. VARIABEL GLOBAL & STATE
// ==========================================
let roleAktif = 'pembeli';

// ==========================================
// 2. LOGIKA LOGIN & REGISTER
// ==========================================

// Fungsi pindah tab di halaman Login
function switchRole(role) {
    roleAktif = role;
    // Hapus class active dari semua tombol tab
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    
    // Tambah class active ke tombol yang diklik
    const idTombol = 'tab' + role.charAt(0).toUpperCase() + role.slice(1);
    const target = document.getElementById(idTombol);
    if (target) target.classList.add('active');
    
    console.log("Role terpilih:", roleAktif);
}

// Fungsi Proses Login
function doLogin() {
    const user = document.getElementById('user').value.trim();
    const pass = document.getElementById('pass').value.trim();

    if (!user || !pass) {
        alert("Username dan Password harus diisi!");
        return;
    }

    // Ambil database user dari localStorage
    let db = JSON.parse(localStorage.getItem('mktUsers')) || [];

    // Cari user yang cocok
    const akun = db.find(u => u.user === user && u.pass === pass);

    if (akun) {
        // Cek apakah role yang dipilih saat login sesuai dengan role akun terdaftar
        if (akun.role === roleAktif) {
            alert("Login Berhasil sebagai " + akun.role.toUpperCase());
            localStorage.setItem('userLogin', JSON.stringify(akun));

            // Redirect berdasarkan role
            if (akun.role === 'penjual') {
                window.location.href = 'penjual.html';
            } else {
                window.location.href = 'index.html';
            }
        } else {
            alert(`Gagal! Akun ini terdaftar sebagai ${akun.role.toUpperCase()}. Silakan pilih tab yang sesuai.`);
        }
    } else {
        alert("Username atau Password salah! Pastikan kamu sudah daftar.");
    }
}

// Fungsi Registrasi Akun Baru
function handleRegister() {
    const user = document.getElementById('regUser').value.trim();
    const pass = document.getElementById('regPass').value.trim();
    const role = document.getElementById('regRole').value;

    if (!user || !pass) {
        alert("Harap isi semua kolom!");
        return;
    }

    let db = JSON.parse(localStorage.getItem('mktUsers')) || [];

    // Cek apakah username sudah ada
    if (db.some(u => u.user === user)) {
        alert("Username sudah digunakan, cari nama lain!");
        return;
    }

    // Simpan akun baru
    db.push({ user, pass, role });
    localStorage.setItem('mktUsers', JSON.stringify(db));

    alert("Pendaftaran Berhasil! Silakan Login.");
    window.location.href = 'login.html';
}

// ==========================================
// 3. MANAJEMEN PRODUK (UNTUK PENJUAL)
// ==========================================

function saveProduct() {
    const nama = document.getElementById('pName').value;
    const harga = document.getElementById('pPrice').value;
    const stok = document.getElementById('pStock').value;
    const fotoInput = document.getElementById('pImage');

    if (!nama || !harga || !stok) {
        alert("Lengkapi data produk!");
        return;
    }

    // Proses Foto (Konversi ke Base64 agar tersimpan di LocalStorage)
    if (fotoInput.files && fotoInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            prosesSimpanProduk(nama, harga, stok, e.target.result);
        };
        reader.readAsDataURL(fotoInput.files[0]);
    } else {
        prosesSimpanProduk(nama, harga, stok, "");
    }
}

function prosesSimpanProduk(nama, harga, stok, foto) {
    let prods = JSON.parse(localStorage.getItem('mktData')) || [];
    prods.push({ 
        nama, 
        harga: parseInt(harga),
        stok: parseInt(stok),
        foto 
    });

    localStorage.setItem('mktData', JSON.stringify(prods));
    alert("Produk Berhasil Ditambahkan!");
    
    // Reset Form
    const fields = ['pName', 'pPrice', 'pStock', 'pImage'];
    fields.forEach(id => { if(document.getElementById(id)) document.getElementById(id).value = ""; });
    
    // Refresh tabel jika di halaman penjual
    if (typeof tampilTabel === "function") tampilTabel();
}

function tampilTabel() {
    const box = document.getElementById('inventoryList');
    if (!box) return;

    let prods = JSON.parse(localStorage.getItem('mktData')) || [];
    box.innerHTML = prods.map((p, i) => `
        <tr>
            <td>
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${p.foto || 'https://via.placeholder.com/40'}" style="width:40px; height:40px; border-radius:5px; object-fit:cover;">
                    <span>${p.nama}</span>
                </div>
            </td>
            <td>Rp ${p.harga.toLocaleString()}</td>
            <td>${p.stok}</td>
            <td>
                <button onclick="hapusProduk(${i})" style="background:#ef4444; color:white; border:none; padding:5px 10px; border-radius:5px; cursor:pointer;">Hapus</button>
            </td>
        </tr>
    `).join('');
}

function hapusProduk(index) {
    if (confirm("Hapus produk ini?")) {
        let prods = JSON.parse(localStorage.getItem('mktData')) || [];
        prods.splice(index, 1);
        localStorage.setItem('mktData', JSON.stringify(prods));
        tampilTabel();
    }
}

// ==========================================
// 4. SISTEM LOGOUT
// ==========================================
function logout() {
    if (confirm("Apakah anda yakin ingin keluar?")) {
        localStorage.removeItem('userLogin');
        window.location.replace('login.html');
    }
}

// Otomatis jalankan tampilTabel jika elemennya ada saat halaman dimuat
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('inventoryList')) {
        tampilTabel();
    }
});
