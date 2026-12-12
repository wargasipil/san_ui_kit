import { defineMessages } from '@wargasipil/san-ui-kit';

// The texts of the app frame every example page sits in: the menu, the
// notifications and the account. An app keeps such texts in its own
// dictionary and passes it to the SanProvider at its root.
export const messages = defineMessages(
  {
    'app.home': 'Home',
    'app.automation': 'Automation',
    'app.workflows': 'Workflows',
    'app.runs': 'Runs',
    'app.scenarios': 'Scenarios',
    'app.browsers': 'Browsers',
    'app.remotes': 'Browser remotes',
    'app.shop': 'Shop',
    'app.products': 'Products',
    'app.settings': 'Settings',
    'app.searched': 'Search: {q}',
    'app.notBuilt': 'This example builds only one page',
    'app.notBuiltHint': 'In an app, the menu opens “{page}”.',
    'app.signedOut': 'Signed out',
    'app.min': '{n} min',
    'app.note.runFailed': 'Crawl Vidara failed',
    'app.note.runFailedDetail': 'Timeout after 60 s',
    'app.note.remoteLost': 'Browser “Base” disconnected',
    'app.note.posted': 'Post to Threads finished',
  },
  {
    'app.home': 'Beranda',
    'app.automation': 'Otomasi',
    'app.workflows': 'Alur kerja',
    'app.runs': 'Proses',
    'app.scenarios': 'Skenario',
    'app.browsers': 'Browser',
    'app.remotes': 'Browser remote',
    'app.shop': 'Toko',
    'app.products': 'Produk',
    'app.settings': 'Pengaturan',
    'app.searched': 'Cari: {q}',
    'app.notBuilt': 'Contoh ini hanya membuat satu halaman',
    'app.notBuiltHint': 'Di aplikasi, menu membuka “{page}”.',
    'app.signedOut': 'Sudah keluar',
    'app.min': '{n} mnt',
    'app.note.runFailed': 'Ambil data Vidara gagal',
    'app.note.runFailedDetail': 'Waktu habis setelah 60 dtk',
    'app.note.remoteLost': 'Browser “Base” terputus',
    'app.note.posted': 'Posting ke Threads selesai',
  },
);

export type AppKey = keyof typeof messages.en;
