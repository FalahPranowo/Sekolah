document.addEventListener('DOMContentLoaded', () => {
    // 0. Layar loading saat memuat halaman & saat berpindah menu internal
    const pageLoader = document.getElementById('page-loader');
    let loaderHideTimer = null;

    function showPageLoader(customText) {
        if (!pageLoader) return;
        clearTimeout(loaderHideTimer);
        const loaderText = pageLoader.querySelector('.loader-text');
        if (loaderText && customText) {
            loaderText.textContent = customText;
        }
        pageLoader.classList.remove('hidden');
        requestAnimationFrame(() => {
            pageLoader.classList.remove('is-hidden');
        });
    }

    function hidePageLoader() {
        if (!pageLoader) return;
        clearTimeout(loaderHideTimer);
        pageLoader.classList.add('is-hidden');
        loaderHideTimer = setTimeout(() => {
            pageLoader.classList.add('hidden');
        }, 380);
    }

    if (document.readyState === 'complete') {
        setTimeout(hidePageLoader, 220);
    } else {
        window.addEventListener('load', () => {
            setTimeout(hidePageLoader, 220);
        });
        setTimeout(hidePageLoader, 2500);
    }

    // Menangani tombol "Back/Forward" browser agar loader tidak nyangkut
    window.addEventListener('pageshow', () => {
        hidePageLoader();
    });

    // Tampilkan animasi 5 titik saat pindah ke menu lain (misal: Profil)
    document.querySelectorAll('a.nav-link[href], .footer-links a[href]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) {
                return;
            }
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank') {
                return;
            }

            const currentFile = window.location.pathname.split('/').pop() || 'beranda.html';
            if (href === currentFile) {
                return;
            }

            e.preventDefault();
            const menuName = link.textContent.trim();
            showPageLoader(menuName ? `Membuka ${menuName}...` : 'Memuat Halaman SNAMA...');

            if (navMenu) {
                navMenu.classList.remove('show');
            }

            setTimeout(() => {
                window.location.href = href;
            }, 280);
        });
    });

    // 1. Toggle menu mobile
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('show');
        });
    }

    // 2. Tandai menu aktif sesuai nama file HTML saat ini
    const currentPage = window.location.pathname.split('/').pop() || 'beranda.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });

    // 2b. Toggle Mode Gelap / Terang (tersimpan di localStorage)
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const themeLabel = document.getElementById('theme-label');
    const rootEl = document.documentElement;

    function syncThemeUI(theme) {
        const isDark = theme === 'dark';
        if (themeLabel) themeLabel.textContent = isDark ? 'I' : 'O';
        if (themeToggle) {
            themeToggle.setAttribute('aria-checked', String(isDark));
            themeToggle.setAttribute('aria-pressed', String(isDark));
            themeToggle.setAttribute('aria-label', isDark ? 'Mode Gelap Aktif (I)' : 'Mode Terang Aktif (O)');
        }
    }

    let initialTheme = rootEl.getAttribute('data-theme');
    if (!initialTheme) {
        try {
            initialTheme = localStorage.getItem('snama-theme') || 'light';
        } catch (e) {
            initialTheme = 'light';
        }
    }

    if (initialTheme === 'dark') {
        rootEl.setAttribute('data-theme', 'dark');
    } else {
        rootEl.removeAttribute('data-theme');
    }
    syncThemeUI(initialTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const nextTheme = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            if (nextTheme === 'dark') {
                rootEl.setAttribute('data-theme', 'dark');
            } else {
                rootEl.removeAttribute('data-theme');
            }
            try {
                localStorage.setItem('snama-theme', nextTheme);
            } catch (e) {}
            syncThemeUI(nextTheme);
        });
    }

    // 3. Filter kategori ekstrakurikuler (halaman ekskul-guru.html)
    const filterButtons = document.querySelectorAll('.filter-btn');
    const ekskulItems = document.querySelectorAll('.ekskul-item');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.dataset.filter;
            ekskulItems.forEach(item => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });

    // 4. Form PPDB (halaman ppdb.html)
    const ppdbForm = document.getElementById('ppdb-form');
    const ppdbAlert = document.getElementById('ppdb-alert');

    if (ppdbForm && ppdbAlert) {
        ppdbForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nama = document.getElementById('nama-siswa').value.trim();
            const nisn = document.getElementById('nisn-siswa').value.trim();
            const jalur = document.getElementById('jalur-ppdb').value;
            const kode = 'SNAMA-' + Math.floor(10000 + Math.random() * 90000);

            ppdbAlert.innerHTML = `
                <strong>Pra-Pendaftaran Tercatat!</strong><br>
                Kode Registrasi: <b>${kode}</b><br>
                Calon Siswa: ${nama} (NISN: ${nisn}) • Jalur: ${jalur}
            `;
            ppdbAlert.classList.remove('hidden');
            ppdbForm.reset();
        });
    }

    // 5. Form Kontak (halaman kontak.html)
    const kontakForm = document.getElementById('kontak-form');
    const kontakAlert = document.getElementById('kontak-alert');

    if (kontakForm && kontakAlert) {
        kontakForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pengirim = document.getElementById('nama-pengirim').value.trim();
            kontakAlert.innerHTML = `Terima kasih, <b>${pengirim}</b>. Pesan Anda telah dicatat untuk tim layanan SNAMA.`;
            kontakAlert.classList.remove('hidden');
            kontakForm.reset();
        });
    }
});

// 6. Modal Detail & Informasi CBT (disiapkan untuk tahap lanjutan)
function openInfoModal(title, htmlMessage) {
    const modal = document.getElementById('info-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');

    if (modal && modalTitle && modalBody) {
        modalTitle.innerHTML = title;
        modalBody.innerHTML = htmlMessage;
        modal.classList.remove('hidden');
    }
}

function closeInfoModal() {
    const modal = document.getElementById('info-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

function openCbtNotice() {
    openInfoModal(
        "Portal Ujian CBT SNAMA",
        "Modul ujian CBT ketat akan dibangun pada tahap berikutnya (mode layar penuh, deteksi pindah tab, dan penguncian sesi). Untuk saat ini, tampilan portal utama sedang difokuskan."
    );
}

/* =========================================================
   TOGGLE MENU MOBILE (#nav-toggle -> #nav-menu)
   ========================================================= */
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (navToggle && navMenu) {
        function closeNavMenu() {
            navMenu.classList.remove('show', 'open', 'active');
            navToggle.setAttribute('aria-expanded', 'false');
        }

        navToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navMenu.classList.toggle('show');
            navMenu.classList.toggle('open', isOpen);
            navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        navMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                closeNavMenu();
            });
        });

        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
                closeNavMenu();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeNavMenu();
            }
        });
    }
