import { defineMessages } from '@wargasipil/san-ui-kit';
import { detailTexts } from './detailTexts';
import { formTexts } from './formTexts';

// The texts of the Categories pages, in English and Indonesian: the list
// here, the detail page's in detailTexts.ts and the dialog's in formTexts.ts;
// all of them make up this one dictionary (the shop's menu is in shared/).
// Category and medicine names are the shop's own data and stay as typed.
export const messages = defineMessages(
  {
    ...detailTexts.en,
    ...formTexts.en,
    'cat.title': 'Categories',
    'cat.description': 'Medicine groups for search, reports and selling rules',
    'cat.add': 'Add category',
    'cat.tableLabel': 'Categories',
    'cat.searchPlaceholder': 'Search categories',
    'cat.more': 'More actions',
    'cat.columns': 'Columns',
    'cat.exportCsv': 'Export CSV',
    'cat.exported': '{n} categories exported to categories.csv',
    'cat.empty': 'No categories yet',
    'cat.emptyHint': 'Add a group first, then its sub-categories.',

    'cat.col.name': 'Category',
    'cat.col.note': 'Description',
    'cat.col.count': 'Medicines',
    'cat.rx': 'Prescription only',
    'cat.countShort': '{n} medicines',
    'cat.countShort_one': '{n} medicine',
    'cat.none': '—',

    'cat.row.menu': 'Actions for {name}',
    'cat.row.open': 'Open',
    'cat.row.edit': 'Edit',
    'cat.row.addSub': 'Add sub-category',
    'cat.row.archive': 'Archive',
    'cat.archive.title': 'Archive {name}?',
    'cat.archive.text': 'It leaves the list and is no longer offered when a medicine is added.',
    'cat.archive.confirm': 'Archive',
    'cat.archived': '{name} archived',
    'cat.refuse.medicines': 'Move the {n} medicines first',
    'cat.refuse.medicines_one': 'Move the {n} medicine first',
    'cat.refuse.medicinesText': '{name} still holds them. Move them to another category, then archive it.',
    'cat.refuse.subs': 'Move the {n} sub-categories first',
    'cat.refuse.subs_one': 'Move the {n} sub-category first',
    'cat.refuse.subsText': '{name} still has them. Move or archive them, then archive the group.',
  },
  {
    ...detailTexts.id,
    ...formTexts.id,
    'cat.title': 'Kategori',
    'cat.description': 'Pengelompokan obat untuk pencarian, laporan, dan aturan jual',
    'cat.add': 'Tambah kategori',
    'cat.tableLabel': 'Kategori',
    'cat.searchPlaceholder': 'Cari kategori',
    'cat.more': 'Aksi lain',
    'cat.columns': 'Atur kolom',
    'cat.exportCsv': 'Ekspor CSV',
    'cat.exported': '{n} kategori diekspor ke kategori.csv',
    'cat.empty': 'Belum ada kategori',
    'cat.emptyHint': 'Tambah golongan dulu, lalu sub-kategorinya.',

    'cat.col.name': 'Kategori',
    'cat.col.note': 'Keterangan',
    'cat.col.count': 'Obat',
    'cat.rx': 'Perlu resep',
    'cat.countShort': '{n} obat',
    'cat.countShort_one': '{n} obat',
    'cat.none': '—',

    'cat.row.menu': 'Aksi untuk {name}',
    'cat.row.open': 'Buka',
    'cat.row.edit': 'Ubah',
    'cat.row.addSub': 'Tambah sub-kategori',
    'cat.row.archive': 'Arsipkan',
    'cat.archive.title': 'Arsipkan {name}?',
    'cat.archive.text': 'Kategori ini keluar dari daftar dan tidak ditawarkan lagi saat menambah obat.',
    'cat.archive.confirm': 'Arsipkan',
    'cat.archived': '{name} diarsipkan',
    'cat.refuse.medicines': 'Pindahkan dulu {n} obat',
    'cat.refuse.medicines_one': 'Pindahkan dulu {n} obat',
    'cat.refuse.medicinesText': '{name} masih berisi obat tersebut. Pindahkan ke kategori lain, lalu arsipkan.',
    'cat.refuse.subs': 'Pindahkan dulu {n} sub-kategori',
    'cat.refuse.subs_one': 'Pindahkan dulu {n} sub-kategori',
    'cat.refuse.subsText': '{name} masih punya sub-kategori tersebut. Pindahkan atau arsipkan dulu, lalu arsipkan golongannya.',
  },
);

export type CatKey = keyof typeof messages.en;
