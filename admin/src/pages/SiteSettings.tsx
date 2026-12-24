import type { SiteSettings as Settings } from '../../../shared/content'
import { siteSettingsIssues } from '../../../shared/checklist'
import { Section } from '../components/Fields'
import { PageSettings } from '../components/PageSettings'
import { PUBLIC_SITE } from '../layout/Shell'

const site = `${PUBLIC_SITE}/id`
/** "https://www.instagram.com/bysajiwa/" or "@bysajiwa" -> "bysajiwa" */
const account = (v: string) => v.trim().replace(/^.*instagram\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, '')

/* Kontak & Footer: what every page of the website shares. */
export default function SiteSettings() {
  return (
    <PageSettings<Settings> pageKey="site" title="Kontak & Footer" description="Nomor, alamat, menu, dan footer. Berlaku di semua halaman website." check={siteSettingsIssues}>
      {(f) => (
        <>
          <Section n={1} title="Kontak" description="Dipakai semua tombol WhatsApp, link Instagram, dan tombol petunjuk arah di website." where="Semua halaman">
            {f.line('contact.whatsapp', 'Nomor WhatsApp & telepon', { placeholder: '+62 811-2526-3333', hint: 'Tampil di footer persis seperti ditulis. Lamaran kerja bisa memakai nomor lain, di Halaman Careers.' })}
            {f.line('contact.instagram', 'Akun Instagram', { prefix: 'instagram.com/', clean: account })}
            {f.line('contact.maps', 'Link Google Maps', { placeholder: 'https://', hint: 'Untuk tombol petunjuk arah di Beranda.' })}
          </Section>

          <Section n={2} title="Alamat" where="Footer dan Google">
            {f.text('footer.address', 'Alamat di footer', 200, { multiline: true })}
            <div className="grid gap-5 sm:grid-cols-3">
              {f.line('contact.street', 'Jalan')}
              {f.line('contact.city', 'Kota')}
              {f.line('contact.region', 'Provinsi')}
            </div>
            <p className="text-xs text-kumo-subtle">Jalan, kota, dan provinsi dikirim ke Google sebagai alamat showroom. Tidak tampil di halaman.</p>
          </Section>

          <Section n={3} title="Tombol WhatsApp" description="Tombol yang ikut di setiap halaman, juga di footer dan penutup halaman Tentang." where="Semua halaman">
            {f.text('booking.label', 'Teks tombol', 30)}
            {f.text('booking.message', 'Pesan yang sudah terisi', 400, { multiline: true })}
          </Section>

          <Section n={4} title="Nama menu" description="Dipakai di menu, footer, dan penunjuk posisi di atas halaman detail. Alamat halamannya tidak berubah." where="Menu dan footer">
            <div className="grid gap-5 sm:grid-cols-2">
              {f.text('nav.home', 'Beranda', 30)}
              {f.text('nav.about', 'Tentang', 30)}
              {f.text('nav.materials', 'Brand & Material', 30)}
              {f.text('nav.projects', 'Proyek', 30)}
              {f.text('nav.events', 'Events', 30, { hint: 'Juga label kecil bagian acara di Beranda.' })}
              {f.text('nav.careers', 'Careers', 30)}
            </div>
          </Section>

          <Section n={5} title="Footer" where="Bawah setiap halaman" href={site}>
            {f.text('footer.heading', 'Judul', 200, { multiline: true })}
            <div className="grid gap-5 sm:grid-cols-3">
              {f.text('footer.visit', 'Label alamat', 40)}
              {f.text('footer.contact', 'Label kontak', 40)}
              {f.text('footer.follow', 'Label Instagram', 40)}
            </div>
            {f.text('footer.rights', 'Teks hak cipta', 80, { hint: 'Setelah “© 2026 SAJIWA.”' })}
            {f.photo('footer.photo', 'Foto', '16 / 9', { slot: 'aspect-[16/9]' })}
          </Section>
        </>
      )}
    </PageSettings>
  )
}
