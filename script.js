
        // --- 1. SERVICE WORKER FOR OFFLINE MODE ---
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', function() {
                const swCode = `
                    const CACHE_NAME = 'ugd-pro-cache-v3';
                    const urlsToCache = [
                        '${window.location.href}',
                        'https://cdn.tailwindcss.com',
                        'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap'
                    ];

                    self.addEventListener('install', event => {
                        event.waitUntil(
                            caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
                        );
                    });

                    self.addEventListener('fetch', event => {
                        event.respondWith(
                            caches.match(event.request).then(response => {
                                return response || fetch(event.request);
                            })
                        );
                    });
                `;
                const blob = new Blob([swCode], {type: 'text/javascript'});
                const swUrl = URL.createObjectURL(blob);
                navigator.serviceWorker.register(swUrl);
            });
        }

        // --- 2. NETWORK STATUS MONITORING ---
        function updateStatus() {
            const label = document.getElementById('offline-label');
            if (navigator.onLine) {
                label.innerText = 'ONLINE';
                label.classList.remove('is-offline');
            } else {
                label.innerText = 'OFFLINE';
                label.classList.add('is-offline');
            }
        }
        window.addEventListener('online', updateStatus);
        window.addEventListener('offline', updateStatus);
        updateStatus();

        // --- 3. TAB LOGIC ---
        const openTab = (evt, tabName) => {
            const contents = document.querySelectorAll(".tab-content");
            const links = document.querySelectorAll(".tab-link");
            contents.forEach(c => c.classList.remove("active"));
            links.forEach(l => l.classList.remove("active-tab"));
            document.getElementById(tabName).classList.add("active");
            evt.currentTarget.classList.add("active-tab");
            evt.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        };

        const clearFields = (sectionId) => {
            const inputs = document.getElementById(sectionId).querySelectorAll('input');
            inputs.forEach(i => i.value = '');
            const res = document.getElementById(`res_${sectionId}`);
            if(res) res.classList.add('hidden');
        };

        // --- 4. CALCULATION LOGIC ---
        // 1. INFUS
        const hitungInfus = () => {
            const vol = parseFloat(document.getElementById('infus_vol').value);
            const jam = parseFloat(document.getElementById('infus_jam').value);
            const faktor = parseInt(document.getElementById('infus_faktor').value);
            if (vol && jam) {
                const tpm = Math.round((vol * faktor) / (jam * 60));
                document.getElementById('val_infus').innerText = tpm;
                document.getElementById('res_infus').classList.remove('hidden');
            }
        };

        // 2. TITRASI
        const hitungTitrasi = () => {
            const bb = parseFloat(document.getElementById('tr_bb').value);
            const dosis = parseFloat(document.getElementById('tr_dosis').value);
            const mg = parseFloat(document.getElementById('tr_obat').value);
            const vol = parseFloat(document.getElementById('tr_pelarut').value);
            if (bb && dosis && mg && vol) {
                const konsentrasi = (mg * 1000) / vol;
                const speed = (dosis * bb * 60) / konsentrasi;
                document.getElementById('val_titrasi').innerText = speed.toFixed(1);
                document.getElementById('konsentrasi_info').innerText = `KONSENTRASI: ${konsentrasi.toLocaleString('id-ID')} mcg/ml`;
                document.getElementById('res_titrasi').classList.remove('hidden');
            }
        };

        // 3. APGAR
        const hitungAPGAR = () => {
            const a = parseInt(document.getElementById('ap_a').value);
            const p = parseInt(document.getElementById('ap_p').value);
            const g = parseInt(document.getElementById('ap_g').value);
            const ac = parseInt(document.getElementById('ap_ac').value);
            const r = parseInt(document.getElementById('ap_r').value);
            const total = a + p + g + ac + r;
            document.getElementById('val_apgar').innerText = total;
            let d = total >= 7 ? "Normal (Bugar)" : total >= 4 ? "Asfiksia Ringan-Sedang" : "Asfiksia Berat";
            let c = total >= 7 ? "bg-emerald-600" : total >= 4 ? "bg-orange-500" : "bg-rose-600";
            document.getElementById('desc_apgar').innerText = d;
            document.getElementById('res_apgar').className = `p-6 ${c} text-white rounded-3xl text-center shadow-xl transition-all`;
        };

        // 4. HPL
        const hitungHPL = () => {
            const val = document.getElementById('hpht_date').value;
            if (!val) return;
            const hpht = new Date(val);
            const hpl = new Date(hpht);
            hpl.setDate(hpl.getDate() + 7);
            hpl.setMonth(hpl.getMonth() - 3);
            hpl.setFullYear(hpl.getFullYear() + 1);
            const opt = { year: 'numeric', month: 'long', day: 'numeric' };
            document.getElementById('val_hpl').innerText = hpl.toLocaleDateString('id-ID', opt);
            const today = new Date();
            const diff = today - hpht;
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            document.getElementById('val_usia_hamil').innerText = `${Math.floor(days/7)} Minggu ${days%7} Hari`;
            document.getElementById('res_hpl').classList.remove('hidden');
        };

        // 5. DOSIS ANAK
        const hitungDosis = () => {
            const bb = parseFloat(document.getElementById('bb_anak').value);
            const ds = parseFloat(document.getElementById('dosis_std').value);
            const smg = parseFloat(document.getElementById('sediaan_mg').value);
            const sml = parseFloat(document.getElementById('sediaan_ml').value);
            if (bb && ds && smg && sml) {
                const res = ((bb * ds) / smg) * sml;
                document.getElementById('val_dosis_ml').innerText = res.toFixed(2);
                document.getElementById('res_dosis').classList.remove('hidden');
            }
        };

        // 6. GCS
        const hitungGCS = () => {
            const e = parseInt(document.getElementById('gcs_e').value);
            const v = parseInt(document.getElementById('gcs_v').value);
            const m = parseInt(document.getElementById('gcs_m').value);
            const t = e + v + m;
            document.getElementById('val_gcs').innerText = t;
            document.getElementById('desc_gcs').innerText = t >= 14 ? "Compos Mentis" : t >= 12 ? "Apatis" : t >= 10 ? "Delirium" : t >= 7 ? "Somnolen" : t >= 5 ? "Sopor" : "Coma";
        };

        // 7. MAP
        const hitungMAP = () => {
            const s = parseFloat(document.getElementById('map_sis').value);
            const d = parseFloat(document.getElementById('map_dia').value);
            if (s && d) {
                const map = Math.round((s + (2 * d)) / 3);
                document.getElementById('val_map').innerText = map;
                document.getElementById('desc_map').innerText = map < 65 ? "RISIKO SYOK" : map > 100 ? "HIPERTENSI" : "NORMAL";
                document.getElementById('res_map').classList.remove('hidden');
            }
        };

        // 8. PARKLAND
        const hitungParkland = () => {
            const bb = parseFloat(document.getElementById('pl_bb').value);
            const ls = parseFloat(document.getElementById('pl_luas').value);
            if (bb && ls) {
                const tot = 4 * bb * ls;
                document.getElementById('val_pl_total').innerText = tot.toLocaleString('id-ID');
                document.getElementById('val_pl_8').innerText = (tot / 2).toLocaleString('id-ID') + " ml";
                document.getElementById('val_pl_16').innerText = (tot / 2).toLocaleString('id-ID') + " ml";
                document.getElementById('res_parkland').classList.remove('hidden');
            }
        };
    
