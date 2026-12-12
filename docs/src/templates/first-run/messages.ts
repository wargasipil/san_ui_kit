import { defineMessages } from '@wargasipil/san-ui-kit';

// The first-run page's own texts, in English and Indonesian.
export const messages = defineMessages(
  {
    'first.title': 'Browser remotes',
    'first.description': 'The browsers this tower can drive for you.',
    'first.emptyTitle': 'Connect your first browser',
    'first.emptyText':
      'Workflows post, upload and crawl through a browser you are signed in to. ' +
      'Connect one to start; it takes about two minutes.',
    'first.step1': 'Install the San Remote extension in Chrome.',
    'first.step2': 'Start San Remote on this computer.',
    'first.step3': 'Press Connect and choose the Chrome profile.',
    'first.connect': 'Connect a browser',
    'first.howItWorks': 'How it works',
    'first.waiting': 'Waiting for the browser',
    'first.waitingHint': 'Open Chrome with the extension; it shows up here by itself.',
    'first.docsOpened': 'The guide opens in a new tab',
  },
  {
    'first.title': 'Browser remote',
    'first.description': 'Browser yang bisa dijalankan tower ini untuk Anda.',
    'first.emptyTitle': 'Sambungkan browser pertama Anda',
    'first.emptyText':
      'Alur kerja memposting, mengunggah dan mengambil data lewat browser tempat Anda sudah masuk. ' +
      'Sambungkan satu untuk mulai; perlu sekitar dua menit.',
    'first.step1': 'Pasang ekstensi San Remote di Chrome.',
    'first.step2': 'Jalankan San Remote di komputer ini.',
    'first.step3': 'Tekan Sambungkan lalu pilih profil Chrome.',
    'first.connect': 'Sambungkan browser',
    'first.howItWorks': 'Cara kerjanya',
    'first.waiting': 'Menunggu browser',
    'first.waitingHint': 'Buka Chrome dengan ekstensinya; browser muncul di sini dengan sendirinya.',
    'first.docsOpened': 'Panduan dibuka di tab baru',
  },
);

export type FirstKey = keyof typeof messages.en;
