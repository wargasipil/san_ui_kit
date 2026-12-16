import { chakra, IconButton } from '@chakra-ui/react';
import { icons, useT } from '@wargasipil/san-ui-kit';
import { ImagePlusIcon, PillIcon } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ProdKey } from '../messages';

export interface PhotoBoxProps {
  // value is the picture's file name; null without one.
  value: string | null;
  onChange(name: string | null): void;
}

// PhotoBox is the medicine's picture in the form: a dashed square to click
// (or drop a photo on) that opens the file picker; with a photo it shows the
// file's name and a button to remove it. The example keeps only the name; an
// app uploads the file.
export function PhotoBox({ value, onChange }: PhotoBoxProps) {
  const { t } = useT<ProdKey>();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <chakra.div position="relative" flexShrink={0} boxSize="24">
      <chakra.input
        ref={input}
        type="file"
        accept="image/*"
        srOnly
        tabIndex={-1}
        onChange={(e) => onChange(e.target.files?.[0]?.name ?? null)}
        data-testid="photo-input"
      />
      <chakra.button
        type="button"
        boxSize="full"
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        gap="1"
        p="2"
        rounded="lg"
        borderWidth="1px"
        borderStyle={value ? 'solid' : 'dashed'}
        borderColor={over ? 'brand.solid' : 'border'}
        bg={value ? 'brand.subtle' : over ? 'brand.subtle' : 'transparent'}
        color={value ? 'brand.fg' : 'ink.muted'}
        cursor="pointer"
        _hover={{ borderColor: 'brand.solid' }}
        _focusVisible={{ outline: '2px solid', outlineColor: 'brand.focusRing', outlineOffset: '2px' }}
        aria-label={value ? t('prod.form.photoChange', { name: value }) : t('prod.form.photoAdd')}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const file = e.dataTransfer.files[0];
          if (file) onChange(file.name);
        }}
        data-testid="photo-box"
      >
        {value ? <PillIcon size={22} /> : <ImagePlusIcon size={22} />}
        {value && (
          <chakra.span textStyle="xs" maxW="full" truncate>
            {value}
          </chakra.span>
        )}
      </chakra.button>
      {value && (
        <IconButton
          size="2xs"
          variant="subtle"
          rounded="full"
          position="absolute"
          top="-2"
          right="-2"
          aria-label={t('prod.form.photoRemove', { name: value })}
          onClick={() => onChange(null)}
        >
          <icons.close />
        </IconButton>
      )}
    </chakra.div>
  );
}
