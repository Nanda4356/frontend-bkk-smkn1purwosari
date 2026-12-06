<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import Api from '../../api/index'

type StatusPerusahaan = 'menunggu' | 'disetujui' | 'ditolak'
type LogoShape = 'circle' | 'square'

interface Perusahaan {
  id: number
  user_id: number
  nama: string
  bidang_usaha?: string | null
  telp: string
  alamat?: string | null
  deskripsi?: string | null
  logo_path?: string | null
  logo_url?: string | null
  status: StatusPerusahaan
  user?: { id: number; email: string } | null
}

// Jumlah mitra yang ditampilkan di beranda
const MAX_TAMPIL = 4

// Ganti ke 'circle' untuk lingkaran semua, atau 'square' untuk kotak semua
const LOGO_SHAPE: LogoShape = 'circle'

const perusahaan = ref<Perusahaan[]>([])
const loading = ref(false)
const error = ref('')

// id perusahaan yang logonya gagal dimuat (diganti inisial)
const logoGagal = ref<number[]>([])

// Hanya perusahaan yang sudah disetujui, dibatasi MAX_TAMPIL
const partners = computed(() =>
  perusahaan.value
    .filter((p) => p.status === 'disetujui')
    .slice(0, MAX_TAMPIL)
)

function tampilkanLogo(p: Perusahaan): boolean {
  return !!p.logo_url && !logoGagal.value.includes(p.id)
}

function logoError(id: number) {
  if (!logoGagal.value.includes(id)) logoGagal.value.push(id)
}

function inisial(nama: string): string {
  const words = nama
    .replace(/^(PT\.?|CV\.?|UD\.?|PERUM\.?)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase()
  }
  return (words[0]?.[0] || nama.trim().charAt(0) || '?').toUpperCase()
}

// Mengambil data mitra dari Laravel (GET /api/mitra)
async function fetchMitra() {
  loading.value = true
  error.value = ''

  try {
    const response = await Api.get('/mitra')
    const body = response.data

    const data: Perusahaan[] = Array.isArray(body)
      ? body
      : Array.isArray(body.data)
        ? body.data
        : Array.isArray(body.data?.data)
          ? body.data.data
          : []

    perusahaan.value = data
  } catch (err: any) {
    console.error('Gagal mengambil data mitra:', err)

    error.value =
      err.response?.data?.message ??
      'Gagal memuat perusahaan mitra.'

    perusahaan.value = []
  } finally {
    loading.value = false
  }
}

onMounted(fetchMitra)
</script>

<template>
  <section id="mitra" class="partners">
    <div class="partners__inner container">
      <header class="partners__head">
        <span class="partners__eyebrow">JARINGAN KEMITRAAN</span>
        <h2>Perusahaan Mitra</h2>
        <p>Mengenal perusahaan yang bekerja sama dengan BKK SMKN 1 Purwosari.</p>
      </header>

      <div v-if="loading" class="partners__state">
        <p>Memuat perusahaan mitra...</p>
      </div>

      <div v-else-if="error" class="partners__state partners__state--error">
        <p>{{ error }}</p>
        <button type="button" class="partners__retry" @click="fetchMitra">
          Coba Lagi
        </button>
      </div>

      <div v-else-if="partners.length === 0" class="partners__state">
        <p>Belum ada perusahaan mitra.</p>
      </div>

      <div v-else class="partners__grid">
        <article v-for="p in partners" :key="p.id" class="partner">
          <div
            class="partner__logo"
            :class="`partner__logo--${LOGO_SHAPE}`"
          >
            <img
              v-if="tampilkanLogo(p)"
              :src="p.logo_url!"
              :alt="`Logo ${p.nama}`"
              loading="lazy"
              @error="logoError(p.id)"
            />
            <span v-else class="partner__fallback" aria-hidden="true">
              {{ inisial(p.nama) }}
            </span>
          </div>

          <h3 :title="p.nama">{{ p.nama }}</h3>
          <hr class="partner__line" />
          <p class="partner__sector" :title="p.bidang_usaha || 'Bidang usaha belum diisi'">
            {{ p.bidang_usaha || 'Bidang usaha belum diisi' }}
          </p>
        </article>
      </div>

      <div class="partners__more">
        <RouterLink to="/mitra" class="partners__btn">
          Lihat Semua Mitra
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.partners {
  background: #fff;
  padding: 56px 16px 64px;
}

.partners__inner {
  max-width: 1120px;
  margin-left: auto;
  margin-right: auto;
}

/* ---------- Header ---------- */
.partners__head {
  text-align: center;
  margin-bottom: 36px;
}

.partners__eyebrow {
  display: block;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.15em;
  color: #ca8a04;
  margin-bottom: 8px;
}

.partners__head h2 {
  font-size: clamp(24px, 3.2vw, 32px);
  font-weight: 800;
  color: #0b2a6f;
  margin: 0 0 8px;
}

.partners__head p {
  font-size: 14px;
  color: var(--muted, #64748b);
  margin: 0;
}

/* ---------- State (Loading / Error / Empty) ---------- */
.partners__state {
  text-align: center;
  padding: 40px 20px;
  border: 1px dashed #cfe3f3;
  border-radius: 12px;
  background: #f8fbfe;
  color: var(--muted, #64748b);
  font-size: 14px;
}

.partners__state p {
  margin: 0;
}

.partners__retry {
  margin-top: 14px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  background: var(--blue, #187dc1);
  border: none;
  border-radius: 999px;
  padding: 8px 20px;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}

.partners__retry:hover {
  background: var(--blue-dark, #0f5c91);
  transform: translateY(-1px);
}

/* ---------- Grid kartu ---------- */
.partners__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  align-items: stretch;
}

.partner {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  background: #fff;
  border: 1px solid var(--blue, #187dc1);
  border-radius: 14px;
  padding: 24px 18px 20px;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.partner:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 24px rgba(24, 125, 193, 0.14);
}

/* Wadah logo seragam 1:1 tanpa border */
.partner__logo {
  position: relative;
  z-index: 1;
  width: 92px;
  height: 92px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: #f8fafc;
  border: none;
  margin-bottom: 16px;
  flex-shrink: 0;
}

.partner__logo--circle {
  border-radius: 50%;
}

.partner__logo--square {
  border-radius: 14px;
}

.partner__logo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border: none;
  border-radius: inherit;
}

.partner__fallback {
  width: 100%;
  height: 100%;
  border: none;
  border-radius: inherit;
  display: grid;
  place-items: center;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: #0b2a6f;
  background: #e0f0fc;
}

.partner h3 {
  position: relative;
  z-index: 2;
  width: 100%;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.35;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.partner__line {
  width: 100%;
  border: 0;
  height: 1px;
  background: #cfe3f3;
  margin: 14px 0 12px;
  flex-shrink: 0;
}

.partner__sector {
  position: relative;
  z-index: 2;
  width: 100%;
  font-size: 12px;
  color: var(--text, #334155);
  line-height: 1.45;
  margin: auto 0 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

/* ---------- Tombol bawah ---------- */
.partners__more {
  display: flex;
  justify-content: center;
  margin-top: 36px;
}

.partners__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #fff;
  background: var(--blue, #187dc1);
  padding: 11px 28px;
  border-radius: 999px;
  text-decoration: none;
  transition: background 0.2s, transform 0.2s;
}

.partners__btn:hover {
  background: var(--blue-dark, #0f5c91);
  transform: translateY(-2px);
}

/* ---------- Responsif ---------- */
@media (max-width: 1024px) {
  .partners__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 18px;
  }
}

@media (max-width: 560px) {
  .partners {
    padding: 44px 14px 52px;
  }

  .partners__head {
    margin-bottom: 26px;
  }

  .partners__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }

  .partner {
    padding: 20px 16px 18px;
    border-radius: 12px;
  }

  .partner__logo {
    width: 82px;
    height: 82px;
    margin-bottom: 14px;
  }

  .partner__fallback {
    font-size: 20px;
  }

  .partners__btn {
    width: 100%;
    max-width: 280px;
  }
}
</style>