import { MAP_PLACES, CENTER, MAX_STOPS, MAX_VALUES, tx, type HomePage } from '../../../shared/content'
import { homePageIssues } from '../../../shared/checklist'
import { FieldShell, Section } from '../components/Fields'
import { PageSettings } from '../components/PageSettings'
import { Repeater } from '../components/Repeater'
import { PUBLIC_SITE } from '../layout/Shell'

const site = `${PUBLIC_SITE}/id`
const places = Array.from({ length: MAP_PLACES }, (_, i) => i)

/* Pengaturan Halaman Beranda. The hero video, the drawing of the map and the animations are in the website's code. */
export default function HomeSettings() {
  return (
    <PageSettings<HomePage> pageKey="home" title="Halaman Beranda" description="Teks dan foto Beranda. Bagian brand, proyek, dan acara diatur di halamannya masing-masing." check={homePageIssues}>
      {(f) => (
        <>
          <Section n={1} title="SEO" description="Judul tab browser dan teks di hasil pencarian Google." where="Tab browser dan Google">
            {f.text('meta.title', 'Judul halaman', 120)}
            {f.text('meta.description', 'Deskripsi', 300, { multiline: true })}
          </Section>

          <Section n={2} title="Hero" description="Video pembuka dan logo besar di atasnya tetap bagian dari website, tidak diatur di sini." where="Paling atas Beranda" href={site}>
            {f.text('hero.title', 'Judul', 80, { hint: 'Di layar tampil sebagai logo SAJIWA. Teks ini yang dibaca Google dan pembaca layar.' })}
          </Section>

          <Section n={3} title="Perkenalan" description="Tiga layar yang berganti saat digulir. Dua foto di layar 1 berubah menjadi dua foto layar 2. Bagian tengah foto yang terlihat." where="Bagian hitam di bawah video" href={site}>
            {f.text('intro.kicker', 'Label kecil', 80)}
            {f.text('intro.heading1', 'Layar 1: judul', 240, { multiline: true })}
            <div className="grid gap-5 sm:grid-cols-2">
              {f.plainPhoto('intro.tall1', 'Layar 1: foto tinggi', 'aspect-[3/4]')}
              {f.plainPhoto('intro.square1', 'Layar 1: foto kotak', 'aspect-square')}
            </div>
            {f.text('intro.heading2', 'Layar 2: judul', 240, { multiline: true })}
            {f.text('intro.cta2', 'Layar 2: tombol ke halaman Tentang', 60)}
            <div className="grid gap-5 sm:grid-cols-2">
              {f.plainPhoto('intro.tall2', 'Layar 2: foto tinggi', 'aspect-[3/4]')}
              {f.plainPhoto('intro.square2', 'Layar 2: foto kotak', 'aspect-square')}
            </div>
            {f.text('intro.heading3', 'Layar 3: judul besar', 80)}
            {f.text('intro.paragraph', 'Layar 3: paragraf', 600, { multiline: true })}
            {f.text('intro.cta', 'Layar 3: link ke halaman Tentang', 60)}
          </Section>

          <Section n={4} title="Peta" description="Gambar peta dan letak pin tetap. Link tombolnya diatur di Kontak & Footer." where="Bagian peta" href={site}>
            {f.text('around.kicker', 'Label kecil', 80)}
            {f.text('around.heading', 'Judul', 160)}
            {f.text('around.description', 'Paragraf', 600, { multiline: true })}
            {f.text('around.directions', 'Teks tombol petunjuk arah', 60)}
            {f.text('around.siteLabel', 'Nama di pin SAJIWA', 60)}
            <FieldShell label="Nama tempat di sekitar" hint="Nomornya sama dengan nomor pin di peta. Sama di kedua bahasa.">
              <div className="grid gap-4 sm:grid-cols-2">{places.map((i) => <div key={i}>{f.line(`around.places.${i}`, `Pin ${i + 1}`)}</div>)}</div>
            </FieldShell>
          </Section>

          <Section n={5} title="Nilai brand" where="Bagian hitam dengan kata besar" href={site}>
            {f.text('values.tag', 'Label kecil', 80)}
            {f.text('values.huge', 'Kata besar', 16, { hint: 'Satu kata pendek: ditulis selebar layar.' })}
            {f.text('values.description', 'Kalimat', 400, { multiline: true })}
            {f.text('values.cta', 'Tombol ke halaman Tentang', 60)}
            {f.photo('values.wide', 'Foto lebar', '600 / 460', { slot: 'aspect-[600/460]' })}
            {f.photo('values.tall', 'Foto tinggi', '3 / 4', { slot: 'aspect-[3/4]' })}
            <FieldShell label="Daftar nilai">
              <Repeater
                field="values.items"
                items={f.draft.values.items}
                onChange={(items) => f.update((x) => ({ ...x, values: { ...x.values, items } }))}
                blank={() => ({ title: tx(), text: tx() })}
                add="Tambah nilai"
                max={MAX_VALUES}
                title={(v, i) => v.title[f.lang] || `Nilai ${i + 1}`}
                render={(_, __, i) => (
                  <>
                    {f.text(`values.items.${i}.title`, 'Judul', 200)}
                    {f.text(`values.items.${i}.text`, 'Teks', 1200, { multiline: true })}
                  </>
                )}
              />
            </FieldShell>
          </Section>

          <Section n={6} title="Tur showroom" description="Deretan foto ruangan yang bergeser ke samping saat digulir." where="Bagian tur showroom" href={site}>
            {f.text('walkthrough.heading', 'Judul', 80)}
            <FieldShell label="Ruangan">
              <Repeater
                field="walkthrough.stops"
                items={f.draft.walkthrough.stops}
                onChange={(stops) => f.update((x) => ({ ...x, walkthrough: { ...x.walkthrough, stops } }))}
                blank={() => ({ label: tx(), photo: { id: '', alt: tx(), focus: { ...CENTER } } })}
                add="Tambah ruangan"
                max={MAX_STOPS}
                title={(s, i) => s.label[f.lang] || `Ruangan ${i + 1}`}
                render={(_, __, i) => (
                  <>
                    {f.text(`walkthrough.stops.${i}.label`, 'Nama ruangan', 60)}
                    {f.photo(`walkthrough.stops.${i}.photo`, 'Foto', i % 2 ? '4 / 5' : '3 / 2', { altOptional: 'Boleh kosong: website memakai nama ruangan.' })}
                  </>
                )}
              />
            </FieldShell>
          </Section>
        </>
      )}
    </PageSettings>
  )
}
