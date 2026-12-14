import { chakra, CloseButton, Dialog, Portal } from '@chakra-ui/react';
import { quickCountText } from '../../components/QuickFilter';
import { useIsPhone } from '../../dates/hooks';
import { useTexts } from '../../i18n/context';
import { useSlotStyles } from '../../theme/recipe';
import { type ImportUi, ImportUiContext } from './context';
import type { importDialogRecipe } from './ImportDialog.recipe';
import { canClose, errorRows, importable, importCounts, nounText } from './logic';
import { ImportCheckStep } from './parts/CheckStep';
import { ImportFooter } from './parts/Footer';
import { ImportHeader } from './parts/Header';
import { ImportMainButton } from './parts/MainButton';
import { ImportPhoneBar } from './parts/PhoneBar';
import { ImportPhoneStep } from './parts/PhoneStep';
import { ImportPickStep } from './parts/PickStep';
import { ImportResultStep } from './parts/ResultStep';
import { importDialogTexts } from './texts';
import type { ImportDialogProps } from './types';
import { useImportFlow } from './useImportFlow';

// ImportDialog is one three-step window for every import of an app
// (medicines, opening stock, customers, suppliers):
//   1. Choose file: a dashed drop zone (drag a file, or "choose a file"), the
//      required and optional columns as code chips, "Download template".
//   2. Check: nothing is saved yet. Chips All / New / Update / Errors, the
//      rows with their status (wrong rows red, with the reason), "Download
//      wrong rows" and the solid "Import 48 medicines".
//   3. Result: Created / Updated / Skipped, "Download report", "Import
//      another file" and the app's done action ("View medicines").
// Below `md` it is full screen: a top bar with the back arrow and the title,
// "Step 2 of 3 · file" instead of the steps, rows as cards with the wrong
// ones first, and the main button full width at the bottom.
//
// The kit reads no file: the app's onFile turns the file into checked rows
// (or throws an Error that says what is wrong), and its onImport saves them.
// While either runs, its button is busy and the window cannot be closed;
// before Import it closes without asking, as nothing is saved yet. Its looks
// are Chakra's Dialog plus the `sanImportDialog` slot recipe.
//
//   <ImportDialog open={open} onOpenChange={({ open }) => setOpen(open)} title="Import medicines"
//     accept=".csv" acceptLabel="CSV" required={['sku', 'name', 'unit', 'price']} columns={columns}
//     noun={{ one: 'medicine', other: 'medicines' }} matchKey="SKU"
//     onFile={(file) => checkMedicines(file)} onImport={(rows) => api.importMedicines(rows)} />

export function ImportDialog(props: ImportDialogProps) {
  const { open, onOpenChange, title, columns, noun, matchKey, doneAction, fullScreen = 'auto', translations } = props;
  const texts = useTexts(importDialogTexts, translations);
  const phone = useIsPhone();
  const sheet = fullScreen === 'auto' ? phone : fullScreen;
  const styles = useSlotStyles<typeof importDialogRecipe>('sanImportDialog', { layout: sheet ? 'sheet' : 'dialog' });
  const flow = useImportFlow(props, sheet, texts);
  const ui: ImportUi = { styles, texts, sheet };

  const close = () => canClose(flow.busy) && onOpenChange({ open: false });
  const rows = flow.check?.rows ?? [];
  const counts = importCounts(rows);
  const count = importable(counts);
  const runLabel = texts.text('run', {
    n: quickCountText(count, texts.lang),
    noun: nounText(noun, count) ?? texts.count('noun', count),
  });
  const note =
    counts.error > 0
      ? matchKey
        ? texts.count('skippedKey', counts.error, { key: matchKey })
        : texts.count('skipped', counts.error)
      : undefined;
  const fileName = flow.step === 'pick' ? undefined : flow.check?.fileName;
  const errorsDownload =
    props.onErrorsDownload && counts.error > 0 ? () => props.onErrorsDownload?.(errorRows(rows)) : undefined;
  const result = flow.result;

  const main = (
    <ImportMainButton
      step={flow.step}
      canNext={flow.file !== null}
      count={count}
      runLabel={runLabel}
      reading={flow.reading}
      importing={flow.importing}
      busy={flow.busy}
      doneAction={doneAction && { label: doneAction.label, onClick: () => (close(), doneAction.onClick()) }}
      onNext={() => void flow.next()}
      onRun={() => void flow.run()}
      onClose={close}
      size={sheet ? 'lg' : 'md'}
    />
  );

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(e) => !e.open && close()}
      placement="center"
      size={sheet ? 'full' : 'lg'}
      scrollBehavior="inside"
      motionPreset={sheet ? 'slide-in-bottom' : 'scale'}
      closeOnEscape={canClose(flow.busy)}
      closeOnInteractOutside={canClose(flow.busy)}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            css={styles.content}
            aria-busy={flow.busy || undefined}
            data-layout={sheet ? 'sheet' : 'dialog'}
            data-step={flow.step}
            data-testid="import-dialog"
          >
            <ImportUiContext.Provider value={ui}>
              {sheet ? (
                <ImportPhoneBar title={title} back={flow.step === 'check'} busy={flow.busy} onPress={flow.step === 'check' ? flow.back : close} />
              ) : (
                <ImportHeader title={title} step={flow.step} fileName={fileName} />
              )}
              <Dialog.Body css={styles.body}>
                {sheet && <ImportPhoneStep step={flow.step} fileName={fileName} />}
                {flow.step === 'pick' && (
                  <ImportPickStep
                    accept={props.accept}
                    acceptLabel={props.acceptLabel}
                    required={props.required}
                    optional={props.optional}
                    file={flow.file}
                    error={flow.error}
                    disabled={flow.busy}
                    onPick={flow.pick}
                    onTemplate={props.onTemplate}
                    sample={props.sample}
                    onSample={() => void flow.pickSample()}
                  />
                )}
                {flow.step === 'check' && (
                  <ImportCheckStep
                    rows={rows}
                    columns={columns}
                    chip={flow.chip}
                    onChip={flow.setChip}
                    onErrorsDownload={props.onErrorsDownload}
                  />
                )}
                {flow.step === 'done' && result && (
                  <ImportResultStep result={result} onReportDownload={props.onReportDownload} onAgain={flow.again} />
                )}
              </Dialog.Body>
              {sheet ? (
                <chakra.div css={styles.phoneBottom}>{main}</chakra.div>
              ) : (
                <ImportFooter
                  step={flow.step}
                  busy={flow.busy}
                  main={main}
                  note={flow.step === 'check' ? note : undefined}
                  onTemplate={props.onTemplate}
                  onErrorsDownload={errorsDownload}
                  onReportDownload={props.onReportDownload && result ? () => props.onReportDownload?.(result) : undefined}
                  onBack={flow.back}
                  onAgain={flow.again}
                />
              )}
              {!sheet && (
                <Dialog.CloseTrigger asChild disabled={flow.busy}>
                  <CloseButton size="sm" aria-label={texts.text('close')} />
                </Dialog.CloseTrigger>
              )}
            </ImportUiContext.Provider>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
