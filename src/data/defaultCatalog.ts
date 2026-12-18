import type { CatalogSettings, TestimonialItem } from '../types/inchCut';

export const WHATSAPP_NUMBER = '601126077607';
export const WHATSAPP_DISPLAY = '011-26077607';

export const MALAYSIAN_STATES = [
  'Selangor',
  'W.P. Kuala Lumpur',
  'W.P. Putrajaya',
  'Johor',
  'Pulau Pinang',
  'Perak',
  'Negeri Sembilan',
  'Melaka',
  'Pahang',
  'Kedah',
  'Terengganu',
  'Kelantan',
  'Perlis',
  'Sabah',
  'Sarawak',
  'W.P. Labuan',
] as const;

export const DEFAULT_CATALOG: CatalogSettings = {
  box1Price: 39,
  box2Price: 70,
  box3Price: 90,
  coffeeTitle: 'INCH-CUT COFFEE',
  coffeeSubtitle:
    'Kopi pracampuran dengan ekstrak Garcinia Cambogia, Senna dan Kodija Cordion. Pek 25g x 10 sachet (250g).',
  coffeeImageUrl: '/assets/inch-cut-coffee.png',
  chocoTitle: 'INCH-CUT CHOCO',
  chocoSubtitle:
    'Minuman koko pracampuran dengan ekstrak Senna, Curcuma, Garcinia dan Kodija Cordion. Pek 25g x 10 sachet (250g).',
  chocoImageUrl: '/assets/inch-cut-choco.png',
  manufacturerInfo:
    'Maklumat pengilang dan pengedar rasmi Nuraz Naila dinyatakan pada cetakan label kotak fizikal INCH-CUT (250g).',
  safetyInfo:
    'Simpan di tempat kering pada suhu bilik. Individu hamil, menyusukan anak atau dalam rawatan perubatan disarankan merujuk doktor terlebih dahulu.',
  registrationInfo:
    'Sebarang nombor pendaftaran atau pengesahan rasmi hanya dipaparkan setelah disahkan oleh pihak pengurusan INCH-CUT.',
  certificationInfo:
    'Status pensijilan rasmi dan dokumen sokongan boleh dikemas kini oleh admin melalui papan pemuka.',
  deliveryFeeNote:
    'Caj penghantaran dan ketersediaan COD mengikut kawasan akan disahkan oleh admin sebelum penghantaran diproses.',
  deliveryAreas:
    'Penghantaran seluruh Semenanjung Malaysia, Sabah & Sarawak. COD tersedia di kawasan terpilih.',
  estimatedDelivery:
    'Anggaran tempoh penghantaran akan dimaklumkan oleh admin mengikut lokasi penerima.',
  codAvailable: true,
  onlineGatewayEnabled: true,
  bankTransferEnabled: true,
  bankName: 'Belum ditetapkan (rujuk Admin di WhatsApp 011-26077607)',
  bankAccountName: 'Sila kemas kini nama akaun di Portal Admin',
  bankAccountNumber: '',
  duitNowNote:
    'Selepas pindahan bank atau DuitNow QR, sertakan nombor rujukan transaksi atau hantar resit ke WhatsApp Admin.',
};

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'wa-testi-1',
    customerName: 'Puan Nadia H.',
    location: 'Shah Alam, Selangor',
    flavour: 'INCH-CUT Coffee',
    rating: 5,
    quote:
      'Salam sis! Nak share feedback lepas hampir habis sekotak Coffee. Pagi tadi timbang berat turun 2.4kg, paling best badan rasa ringan sangat nak buat kerja. Memang lawas dan tak rasa lesu pun!',
    channel: 'WhatsApp',
    highlightTag: 'Berat turun & badan rasa ringan',
    whatsappTime: '09:18 PG',
    whatsappReply: 'Alhamdulillah terima kasih Puan Nadia! Seronok dengar badan makin ringan 😊',
    isPlaceholder: false,
    published: true,
  },
  {
    id: 'wa-testi-2',
    customerName: 'Encik Amirul R.',
    location: 'Johor Bahru, Johor',
    flavour: 'INCH-CUT Choco',
    rating: 5,
    quote:
      'Assalamualaikum admin, saya ambil INCH-CUT Choco setiap malam. Masuk kotak kedua ni rasa badan ringan je bangun pagi, perut pun rasa selesa & berat dah turun sikit demi sikit. Rasa coklat dia memang sedap!',
    channel: 'WhatsApp',
    highlightTag: 'Rasa badan ringan setiap pagi',
    whatsappTime: '08:42 PG',
    whatsappReply: 'Waalaikumussalam Encik Amirul! Teruskan rutin minum air kosong ya 👍',
    isPlaceholder: false,
    published: true,
  },
  {
    id: 'wa-testi-3',
    customerName: 'Kak Farah Z.',
    location: 'Cheras, Kuala Lumpur',
    flavour: 'Kombo Coffee & Choco',
    rating: 5,
    quote:
      'Sis, nak repeat order Kombo 3 kotak lagi! Cuba Coffee pagi dan Choco malam, alhamdulillah berat turun hampir 3kg dan badan rasa lebih ringan bila berjalan. Suami pun tumpang minum sekali.',
    channel: 'WhatsApp',
    highlightTag: 'Repeat order · Berat turun',
    whatsappTime: '02:15 PTG',
    whatsappReply: 'Terima kasih Kak Farah! Kami proses penghantaran kombo 3 kotak hari ini juga ✨',
    isPlaceholder: false,
    published: true,
  },
];
