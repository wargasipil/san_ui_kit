import { useEffect, useState } from 'react';
import { notify } from '../../components/Toast';
import type { Texts } from '../../i18n/context';
import { useBusyAction } from '../../loading';
import { acceptsFile, errorMessage, type ImportChip, importCounts, type ImportStep, rowsToImport, startChip } from './logic';
import type { ImportDialogTextName } from './texts';
import type { ImportCheck, ImportDialogProps, ImportResult } from './types';

export interface ImportFlow {
  step: ImportStep;
  file: File | null;
  check: ImportCheck | null;
  result: ImportResult | null;
  // error is the first step's message: a refused or unreadable file.
  error: string | null;
  chip: ImportChip;
  setChip(chip: ImportChip): void;
  reading: boolean;
  importing: boolean;
  busy: boolean;
  pick(file: File): void;
  pickSample(): Promise<void>;
  next(): Promise<void>;
  back(): void;
  run(): Promise<void>;
  again(): void;
}

type FlowProps = Pick<ImportDialogProps, 'open' | 'accept' | 'onFile' | 'onImport' | 'sample'>;

// useImportFlow holds the steps of ImportDialog: the picked file, the check
// the app made of it, the chip on show and the result. Continue runs the
// app's onFile, Import its onImport; both lock the dialog while they run. It
// starts over each time the dialog opens.
export function useImportFlow(props: FlowProps, phone: boolean, texts: Texts<ImportDialogTextName>): ImportFlow {
  const { open, accept, onFile, onImport, sample } = props;
  const [step, setStep] = useState<ImportStep>('pick');
  const [file, setFile] = useState<File | null>(null);
  const [check, setCheck] = useState<ImportCheck | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chip, setChip] = useState<ImportChip>('all');

  const reset = () => {
    setStep('pick');
    setFile(null);
    setCheck(null);
    setResult(null);
    setError(null);
    setChip('all');
  };
  useEffect(() => {
    if (open) reset();
  }, [open]);

  const pick = (next: File) => {
    if (!acceptsFile(next, accept)) {
      setError(texts.text('wrongType', { name: next.name }));
      return;
    }
    setFile(next);
    setError(null);
  };

  const reading = useBusyAction(async () => {
    if (!file) return;
    try {
      const made = await onFile(file);
      if (made.rows.length === 0) {
        setError(texts.text('noRows'));
        return;
      }
      setCheck(made);
      setChip(startChip(importCounts(made.rows), phone));
      setError(null);
      setStep('check');
    } catch (e) {
      setError(errorMessage(e) ?? texts.text('unreadable'));
    }
  });

  const importing = useBusyAction(async () => {
    if (!check) return;
    try {
      setResult(await onImport(rowsToImport(check.rows)));
      setStep('done');
    } catch (e) {
      notify.failed({ title: texts.text('failed'), error: e, onRetry: () => void importing.run() });
    }
  });

  return {
    step,
    file,
    check,
    result,
    error,
    chip,
    setChip,
    reading: reading.busy,
    importing: importing.busy,
    busy: reading.busy || importing.busy,
    pick,
    pickSample: async () => {
      if (sample) pick(await sample.onPick());
    },
    next: async () => {
      await reading.run();
    },
    back: () => setStep('pick'),
    run: async () => {
      await importing.run();
    },
    again: reset,
  };
}
