import { defineMessages } from '@wargasipil/san-ui-kit';

// The site's own texts (navigation, header, footer) in both languages. The
// page bodies are written in English; the examples follow the chosen language
// because the kit's components translate themselves.
export const siteMessages = defineMessages(
  {
    'site.name': 'San UI Kit',
    'site.storybook': 'Storybook',
    'site.github': 'Source on GitHub',
    'site.version': 'v{version} · beta',
    'site.notFound': 'Page not found',
    'site.notFoundHint': 'The link may be old. Pick a page on the left.',
    'site.backHome': 'Go to the introduction',
    'site.englishOnly': 'The page texts are in English; the examples follow the chosen language.',
    'site.loading': 'Loading page…',
    'site.prev': 'Previous',
    'site.next': 'Next',

    'group.start': 'Start',
    'group.foundations': 'Foundations',
    'group.components': 'Components',

    'page.introduction': 'Introduction',
    'page.getting-started': 'Getting started',
    'page.colours': 'Colours and tokens',
    'page.typography': 'Typography',
    'page.i18n': 'Languages (i18n)',
    'page.app-shell': 'AppShell',
    'page.theme-switch': 'ThemeSwitch',
    'page.language-switch': 'LanguageSwitch',
    'page.toast': 'Toasts (notify)',
    'page.status-badge': 'StatusBadge',
    'page.empty-state': 'EmptyState',
    'page.confirm-dialog': 'ConfirmDialog',
    'page.page-header': 'PageHeader',
    'page.code-block': 'CodeBlock',
    'page.stat': 'Stat',
    'page.data-table': 'DataTable',

    'example.preview': 'Preview',
    'example.source': 'Source',
  },
  {
    'site.name': 'San UI Kit',
    'site.storybook': 'Storybook',
    'site.github': 'Kode sumber di GitHub',
    'site.version': 'v{version} · beta',
    'site.notFound': 'Halaman tidak ditemukan',
    'site.notFoundHint': 'Tautannya mungkin sudah lama. Pilih halaman di sebelah kiri.',
    'site.backHome': 'Ke halaman pengantar',
    'site.englishOnly': 'Teks halaman ditulis dalam bahasa Inggris; contohnya mengikuti bahasa yang dipilih.',
    'site.loading': 'Memuat halaman…',
    'site.prev': 'Sebelumnya',
    'site.next': 'Berikutnya',

    'group.start': 'Mulai',
    'group.foundations': 'Dasar',
    'group.components': 'Komponen',

    'page.introduction': 'Pengantar',
    'page.getting-started': 'Memulai',
    'page.colours': 'Warna dan token',
    'page.typography': 'Tipografi',
    'page.i18n': 'Bahasa (i18n)',
    'page.app-shell': 'AppShell',
    'page.theme-switch': 'ThemeSwitch',
    'page.language-switch': 'LanguageSwitch',
    'page.toast': 'Notifikasi (notify)',
    'page.status-badge': 'StatusBadge',
    'page.empty-state': 'EmptyState',
    'page.confirm-dialog': 'ConfirmDialog',
    'page.page-header': 'PageHeader',
    'page.code-block': 'CodeBlock',
    'page.stat': 'Stat',
    'page.data-table': 'DataTable',

    'example.preview': 'Pratinjau',
    'example.source': 'Kode',
  },
);

export type SiteKey = keyof typeof siteMessages.en;
