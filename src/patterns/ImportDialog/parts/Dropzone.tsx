import { chakra } from '@chakra-ui/react';
import { type DragEvent, type ReactNode, useRef, useState } from 'react';
import { icons } from '../../../icons';
import { useImportUi } from '../context';

export interface ImportDropzoneProps {
  accept?: string;
  acceptLabel?: ReactNode;
  file: File | null;
  disabled: boolean;
  onPick(file: File): void;
}

// Dropzone is the big dashed area of the first step: the upload icon, "Drag
// a file here or choose a file" (the link-styled button opens the file
// input; it is the keyboard's way in) and the accepted types under it. A
// file dragged over lights the area up; dropping picks it. Once a file is
// picked the area shows its name and the link reads "Choose another file".
export function ImportDropzone({ accept, acceptLabel, file, disabled, onPick }: ImportDropzoneProps) {
  const { styles, texts } = useImportUi();
  const input = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(false);

  const over = (e: DragEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    setActive(true);
  };
  const drop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setActive(false);
    const next = e.dataTransfer.files?.[0];
    if (next && !disabled) onPick(next);
  };

  return (
    <chakra.div
      css={styles.drop}
      data-active={active ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      onDragOver={over}
      onDragEnter={over}
      onDragLeave={() => setActive(false)}
      onDrop={drop}
      data-testid="import-drop"
    >
      <chakra.span css={styles.dropIcon} aria-hidden asChild>
        <icons.upload />
      </chakra.span>
      {active ? (
        <chakra.p css={styles.dropText}>{texts.text('dropActive')}</chakra.p>
      ) : file ? (
        <chakra.p css={styles.dropText}>
          <chakra.strong data-testid="import-file-name">{file.name}</chakra.strong> ·{' '}
          <chakra.button type="button" css={styles.dropLink} disabled={disabled} onClick={() => input.current?.click()}>
            {texts.text('changeFile')}
          </chakra.button>
        </chakra.p>
      ) : (
        <chakra.p css={styles.dropText}>
          {texts.text('dropText')}{' '}
          <chakra.button
            type="button"
            css={styles.dropLink}
            disabled={disabled}
            onClick={() => input.current?.click()}
            data-testid="import-pick"
          >
            {texts.text('pickFile')}
          </chakra.button>
        </chakra.p>
      )}
      {acceptLabel && <chakra.p css={styles.dropHint}>{acceptLabel}</chakra.p>}
      <chakra.input
        ref={input}
        type="file"
        accept={accept}
        hidden
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const next = e.currentTarget.files?.[0];
          e.currentTarget.value = '';
          if (next) onPick(next);
        }}
        data-testid="import-input"
      />
    </chakra.div>
  );
}
