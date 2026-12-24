import { ABOUT_AUDIENCES, ABOUT_BUILDING, ABOUT_PURPOSES, type AboutPage } from '../../../shared/content'
import { aboutPageIssues } from '../../../shared/checklist'
import { Section } from '../components/Fields'
import { PageSettings } from '../components/PageSettings'
import { PUBLIC_SITE } from '../layout/Shell'

const site = `${PUBLIC_SITE}/id/about`
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i)
const row = 'grid gap-4 border-t border-kumo-hairline pt-5'
const rowTitle = 'text-sm font-semibold text-kumo-strong'

/* Pengaturan Halaman Tentang. The number of quadrants, partners and building photos is part of the page's layout. */
export default function AboutSettings() {
  return (
    <PageSettings<AboutPage> pageKey="about" title="Halaman Tentang" description="Semua teks dan foto halaman Tentang." check={aboutPageIssues}>
      {(f) => (
        <>
          <Section n={1} title="SEO" description="Judul tab browser dan teks di hasil pencarian Google." where="Tab browser dan Google">
            {f.text('meta.title', 'Judul halaman', 120)}
            {f.text('meta.description', 'Deskripsi', 300, { multiline: true })}
          </Section>

          <Section n={2} title="Hero" description="Bagian paling atas halaman." where="Atas halaman Tentang" href={site}>
            {f.text('hero.kicker', 'Label kecil', 80)}
            {f.text('hero.title', 'Judul', 160)}
            {f.text('hero.description', 'Deskripsi', 400, { multiline: true })}
            {f.photo('hero.photo', 'Foto hero', '16 / 9', { slot: 'aspect-[16/9]' })}
          </Section>

          <Section n={3} title="Perkenalan" description="Siapa SAJIWA, arti namanya, huruf A, dan logogram. Tulis *kata* untuk huruf miring." where="Bagian putih di bawah hero" href={site}>
            {f.text('intro.kicker', 'Label kecil', 80)}
            {f.text('intro.title', 'Judul', 80, { hint: 'Tampil satu baris di layar lebar: sekitar 30 huruf paling pas.' })}
            {f.text('intro.lead', 'Kalimat utama', 600, { multiline: true })}
            {f.text('intro.text', 'Paragraf', 600, { multiline: true })}
            <div className={row}>
              <h3 className={rowTitle}>Arti nama</h3>
              {f.text('intro.name.label', 'Label', 80)}
              <div className="grid gap-5 sm:grid-cols-2">
                {f.text('intro.name.glossSa', 'Di bawah “SA”', 20)}
                {f.text('intro.name.glossJiwa', 'Di bawah “JIWA”', 20)}
              </div>
              {f.text('intro.name.meaning', 'Kalimat untuk pembaca layar', 160, { hint: 'Dibacakan sebagai pengganti gambar SA + JIWA.' })}
              {f.text('intro.name.text', 'Teks', 600, { multiline: true })}
            </div>
            <div className={row}>
              <h3 className={rowTitle}>Huruf A</h3>
              {f.text('intro.letter.label', 'Label', 80)}
              {f.text('intro.letter.text', 'Teks', 600, { multiline: true })}
            </div>
            <div className={row}>
              <h3 className={rowTitle}>Logogram</h3>
              {f.text('intro.mark.label', 'Label', 80)}
              {f.text('intro.mark.text', 'Teks', 600, { multiline: true })}
            </div>
          </Section>

          <Section n={4} title="Keyakinan" where="Bagian hitam pertama" href={site}>
            {f.text('story.kicker', 'Label kecil', 80)}
            {f.text('story.title', 'Judul', 160)}
            {f.text('story.statement', 'Pernyataan besar', 600, { multiline: true })}
            {f.text('story.body', 'Paragraf', 2400, { multiline: true, hint: 'Baris kosong memisahkan paragraf.' })}
            {f.photo('story.portrait', 'Foto tinggi', '3 / 4', { slot: 'aspect-[3/4]' })}
            {f.photo('story.square', 'Foto kotak', '1 / 1', { slot: 'aspect-square' })}
          </Section>

          <Section n={5} title="Di showroom" description="Empat kata besar. Semuanya ditulis sebesar kata yang paling panjang." where="Bagian putih dengan empat kata" href={site}>
            {f.text('purpose.kicker', 'Label kecil', 80)}
            {f.text('purpose.title', 'Judul', 160)}
            {f.text('purpose.intro', 'Paragraf', 600, { multiline: true })}
            {upTo(ABOUT_PURPOSES).map((i) => (
              <div key={i} className={row}>
                {f.text(`purpose.items.${i}.title`, `Kata ${i + 1}`, 24)}
                {f.text(`purpose.items.${i}.text`, `Teks ${i + 1}`, 400, { multiline: true })}
              </div>
            ))}
          </Section>

          <Section n={6} title="Dengan siapa kami bekerja" description="Enam mitra, masing-masing dengan fotonya. Foto pertama yang membesar lebih dulu." where="Bagian hitam kedua" href={site}>
            {f.text('audience.kicker', 'Label kecil', 80)}
            {f.text('audience.title', 'Judul', 160)}
            {f.text('audience.intro', 'Paragraf', 600, { multiline: true })}
            {upTo(ABOUT_AUDIENCES).map((i) => (
              <div key={i} className={row}>
                <h3 className={rowTitle}>Mitra {i + 1}</h3>
                {f.text(`audience.items.${i}.name`, 'Nama', 60)}
                {f.text(`audience.items.${i}.text`, 'Teks', 400, { multiline: true })}
                {f.photo(`audience.items.${i}.photo`, 'Foto', '16 / 9')}
              </div>
            ))}
          </Section>

          <Section n={7} title="Gedung" description="Tujuh foto yang dipotong miring jadi satu kolase. Foto 1 di tengah, lalu membesar memenuhi layar." where="Bagian kolase gedung" href={site}>
            {f.text('building.kicker', 'Label kecil', 80)}
            {f.text('building.title', 'Judul', 160)}
            {f.text('building.statement', 'Pernyataan di atas foto', 600, { multiline: true })}
            {f.text('building.text', 'Paragraf di atas foto', 600, { multiline: true })}
            {upTo(ABOUT_BUILDING).map((i) => (
              <div key={i} className={row}>
                {f.photo(`building.photos.${i}`, `Foto ${i + 1}`, i ? '4 / 3' : '16 / 9')}
              </div>
            ))}
          </Section>

          <Section n={8} title="Penutup" description="Ajakan berkunjung, dan link ke halaman Brand & Material. Pesan WhatsApp-nya diatur di Kontak & Footer." where="Bagian terakhir halaman" href={site}>
            {f.text('closing.kicker', 'Label kecil', 80)}
            {f.text('closing.title', 'Judul', 160)}
            {f.text('closing.text', 'Teks', 600, { multiline: true })}
            {f.text('closing.cta', 'Tombol WhatsApp', 60)}
            {f.text('closing.next', 'Label halaman berikutnya', 60)}
            {f.photo('closing.nextPhoto', 'Foto di dalam judul halaman berikutnya', '2 / 1', { slot: 'aspect-[2/1]' })}
          </Section>
        </>
      )}
    </PageSettings>
  )
}
