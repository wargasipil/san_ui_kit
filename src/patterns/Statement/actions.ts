import { createElement, type ReactNode, useCallback, useMemo } from 'react';
import { icons } from '../../icons';
import { useTexts } from '../../i18n/context';
import { confirm } from '../ConfirmDialog';
import { headerMenuEntries } from './header';
import { type StatementTranslations, statementTexts } from './texts';

// The actions of a statement page (guidelines section 5, "Financial
// statements", rules 4 to 6): Download PDF, and the "..." entries Excel,
// Close period and the owner's Reopen (which asks first). StatementHeader
// shows them; on phones an app inside AppShell moves them to the top bar:
//
//   const actions = useStatementActions({ final, onDownloadPdf, onDownloadExcel, onClosePeriod, onReopen });
//   <AppShell.PageActions phoneOnly main={actions.pdf} more={actions.more} />
//   <StatementHeader topBarActions … />
//
// The shape of an action is the one AppShell.PageActions takes.

export interface StatementAction {
  value: string;
  label: string;
  icon: ReactNode;
  onSelect(): void;
  // quiet: Download PDF is not the screen's solid button (an outline button,
  // a plain icon in the phone's top bar).
  quiet?: boolean;
  // apart puts the entry under a divider in the header's "..." menu.
  apart?: boolean;
}

export interface StatementActionsOptions {
  // final: the period is closed (Reopen instead of Close period).
  final?: boolean;
  // Each action shows only when given; leave out onReopen for everyone but
  // the owner.
  onDownloadPdf?(): void;
  onDownloadExcel?(): void;
  onClosePeriod?(): void;
  onReopen?(): void | Promise<void>;
  translations?: StatementTranslations;
}

export interface StatementActions {
  // pdf is Download PDF, when the app gives it.
  pdf?: StatementAction;
  // more are the "..." entries in order.
  more: StatementAction[];
}

// useStatementActions gives a statement page's actions with the kit's texts
// and icons; Reopen asks first with ConfirmDialog.
export function useStatementActions(options: StatementActionsOptions): StatementActions {
  const { final = false, onDownloadPdf, onDownloadExcel, onClosePeriod, onReopen, translations } = options;
  const texts = useTexts(statementTexts, translations);
  const reopen = useCallback(() => {
    if (!onReopen) return;
    void confirm({
      title: texts.text('reopenTitle'),
      description: texts.text('reopenText'),
      confirmLabel: texts.text('reopenConfirm'),
      onConfirm: onReopen,
    });
  }, [onReopen, texts]);

  return useMemo(() => {
    const offer = { excel: !!onDownloadExcel, close: !!onClosePeriod, reopen: !!onReopen };
    const more = headerMenuEntries(final, offer).map(
      (entry): StatementAction =>
        entry === 'excel'
          ? {
              value: entry,
              label: texts.text('downloadExcel'),
              icon: createElement(icons.spreadsheet),
              onSelect: () => onDownloadExcel?.(),
            }
          : entry === 'close'
            ? {
                value: entry,
                label: texts.text('closePeriod'),
                icon: createElement(icons.locked),
                onSelect: () => onClosePeriod?.(),
                apart: true,
              }
            : { value: entry, label: texts.text('reopen'), icon: createElement(icons.unlocked), onSelect: reopen, apart: true },
    );
    const pdf: StatementAction | undefined = onDownloadPdf
      ? {
          value: 'pdf',
          label: texts.text('downloadPdf'),
          icon: createElement(icons.download),
          onSelect: onDownloadPdf,
          quiet: true,
        }
      : undefined;
    return { pdf, more };
  }, [final, onDownloadPdf, onDownloadExcel, onClosePeriod, onReopen, reopen, texts]);
}
