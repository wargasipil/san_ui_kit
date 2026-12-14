import type { ReactNode } from 'react';
import type { ImportDialogTranslations } from './texts';

// The public types of ImportDialog. Reading and checking the file is the
// app's job (the kit reads no CSV or Excel itself): the app turns the file
// into checked rows (ImportCheck), the dialog shows them, and the app saves
// them when the user presses Import (onImport).

// ImportRowStatus: 'new' adds a record, 'update' changes one that exists
// (matched by its key, a SKU), 'error' is skipped with its reason.
export type ImportRowStatus = 'new' | 'update' | 'error';

export interface ImportRow {
  // line is the row's line in the file (the header is line 1).
  line: number;
  status: ImportRowStatus;
  // reason says what is wrong with an 'error' row ("price is not a number").
  reason?: ReactNode;
  // badge replaces the status badge's text ("Price change" for an update).
  badge?: ReactNode;
  // values are the row's cells, by column key; empty ones show a dash.
  values: Record<string, ReactNode>;
}

export interface ImportCheck {
  fileName: string;
  rows: ImportRow[];
}

export interface ImportResult {
  created: number;
  updated: number;
  skipped: number;
}

// ImportColumn is a column of the check table (and of the phone's cards).
export interface ImportColumn {
  key: string;
  label: ReactNode;
  // numeric right-aligns the column with tabular figures (prices, amounts).
  numeric?: boolean;
  // mono shows the values in the code font (SKUs, codes).
  mono?: boolean;
  // card is where the column shows on a phone's card: 'title' (bold, the
  // first line), 'meta' (the muted line after "row 4"; the default) or 'hidden'.
  card?: 'title' | 'meta' | 'hidden';
}

// ImportNoun names what is imported in "Import 48 medicines": the two forms,
// or a function of the count.
export type ImportNoun = { one: string; other: string } | ((n: number) => string);

export interface ImportDialogAction {
  label: ReactNode;
  onClick(): void;
}

// ImportSample offers a built-in example file under the column list ("Try
// with the sample file"), for demos and first-time users with no file yet.
export interface ImportSample {
  label: ReactNode;
  onPick(): File | Promise<File>;
}

export interface ImportDialogProps {
  open: boolean;
  onOpenChange(details: { open: boolean }): void;
  // title says what is imported ("Import medicines").
  title: ReactNode;
  // accept is the file input's accept list ('.csv,.xlsx'); a dropped file of
  // another type is refused with a message.
  accept?: string;
  // acceptLabel is the line under the drop text ("CSV or Excel (.xlsx)").
  acceptLabel?: ReactNode;
  // required and optional are the file's column names, shown as code chips.
  required: readonly string[];
  optional?: readonly string[];
  // onTemplate adds "Download template" (the app makes the file).
  onTemplate?(): void;
  // sample adds a link that picks a built-in example file.
  sample?: ImportSample;
  // onFile reads and checks the file. Throw an Error whose message says what
  // is wrong for a file that cannot be used: it shows in the first step.
  onFile(file: File): Promise<ImportCheck>;
  // columns of the check table, between the row number and the status.
  columns: readonly ImportColumn[];
  // noun is what the main button imports ("Import 48 medicines"); default "rows".
  noun?: ImportNoun;
  // matchKey names what matches a row to an existing record ("SKU"), in the
  // note under the check step.
  matchKey?: string;
  // onImport saves the new and changed rows; a rejection keeps the check
  // step and shows an error toast with "Try again".
  onImport(rows: ImportRow[]): Promise<ImportResult>;
  // onErrorsDownload adds "Download wrong rows" when some rows are wrong.
  onErrorsDownload?(rows: ImportRow[]): void;
  // onReportDownload adds "Download report" to the result.
  onReportDownload?(result: ImportResult): void;
  // doneAction is the result's main button ("View medicines"); without it
  // the button is "Done" and closes the dialog.
  doneAction?: ImportDialogAction;
  // fullScreen: 'auto' (default) is full screen below `md` only.
  fullScreen?: 'auto' | boolean;
  translations?: ImportDialogTranslations;
}
