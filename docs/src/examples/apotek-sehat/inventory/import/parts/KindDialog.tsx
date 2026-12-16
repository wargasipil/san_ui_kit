import { ImportDialog, notify, useT } from '@wargasipil/san-ui-kit';
import { type ImportKind, kindSpecs } from '../kinds';
import type { ImpKey } from '../messages';
import { sampleCsv, templateCsv } from '../samples';
import { columnsOf, dialogRows, downloadText, headerNames, rowsCsv } from '../texts';
import type { useImports } from '../useImports';

export interface KindDialogProps {
  kind: ImportKind;
  open: boolean;
  onOpenChange(open: boolean): void;
  store: ReturnType<typeof useImports>;
  // onView shows the kind's records (the result's main button).
  onView(): void;
}

// KindDialog is the one ImportDialog of the shop, set up for one kind: its
// columns, template, sample file, checks and what a row is called.
export function KindDialog({ kind, open, onOpenChange, store, onView }: KindDialogProps) {
  const { t, lang } = useT<ImpKey>();
  const spec = kindSpecs[kind];
  const names = headerNames(t);
  // fileName is a download's name in the page's language: "contoh-obat.csv".
  const what = t(`imp.kind.${kind}` as ImpKey).toLowerCase().replace(/\s+/g, '-');
  const fileName = (file: ImpKey) => `${t(file)}-${what}.csv`;
  const download = (name: string, text: string) => {
    downloadText(name, text);
    notify(t('imp.downloaded', { name }), 'success');
  };

  return (
    <ImportDialog
      open={open}
      onOpenChange={(d) => onOpenChange(d.open)}
      title={t(`imp.open.${kind}` as ImpKey)}
      accept=".csv,.xlsx"
      acceptLabel={t('imp.accept')}
      required={spec.fields.filter((f) => f.required).map((f) => names[f.id])}
      optional={spec.fields.filter((f) => !f.required).map((f) => names[f.id])}
      onTemplate={() => download(fileName('imp.file.template'), templateCsv(kind, names))}
      sample={{
        label: t('imp.sample'),
        onPick: () => new File([sampleCsv(kind, names)], fileName('imp.file.sample'), { type: 'text/csv' }),
      }}
      onFile={async (file) => ({ fileName: file.name, rows: dialogRows(kind, await store.check(kind, file), t, lang) })}
      columns={columnsOf(kind, t)}
      noun={{ one: t(`imp.one.${kind}` as ImpKey), other: t(`imp.other.${kind}` as ImpKey) }}
      matchKey={t(`imp.match.${kind}` as ImpKey)}
      onImport={() => store.save(kind)}
      onErrorsDownload={() =>
        download(
          fileName('imp.file.errors'),
          rowsCsv(kind, store.checked.current.filter((r) => r.status === 'error'), t),
        )
      }
      onReportDownload={() => download(fileName('imp.file.report'), rowsCsv(kind, store.checked.current, t))}
      doneAction={{ label: t(`imp.view.${kind}` as ImpKey), onClick: onView }}
    />
  );
}
