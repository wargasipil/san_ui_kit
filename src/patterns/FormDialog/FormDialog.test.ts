import { describe, expect, it } from 'vitest';
import { canDismiss, closesAfterSubmit, firstField, formDialogLayout } from './logic';
import { formDialogTexts } from './texts';

// The logic of FormDialog (guidelines section 6, "Creating things" and
// "Loading"). The stories test the same in a browser (FormDialog.stories.tsx).

describe('formDialogLayout', () => {
  it('is the dialog in the middle from md on and full screen on phones', () => {
    expect(formDialogLayout('auto', false)).toBe('dialog');
    expect(formDialogLayout('auto', true)).toBe('sheet');
  });
  it('can be forced either way', () => {
    expect(formDialogLayout(true, false)).toBe('sheet');
    expect(formDialogLayout(false, true)).toBe('dialog');
  });
});

describe('canDismiss', () => {
  it('locks Escape, a click outside, the close button and Cancel while saving', () => {
    expect(canDismiss(true)).toBe(false);
    expect(canDismiss(false)).toBe(true);
  });
});

describe('closesAfterSubmit', () => {
  it('closes after a save that went through', () => {
    expect(closesAfterSubmit({ status: 'done' }, undefined)).toBe(true);
    expect(closesAfterSubmit({ status: 'done' }, { id: 'PAB-005' })).toBe(true);
  });
  it('stays open when onSubmit answered false (a required field is empty)', () => {
    expect(closesAfterSubmit({ status: 'done' }, false)).toBe(false);
  });
  it('stays open after a failed save (it unlocks and shows the toast) and on a second click while busy', () => {
    expect(closesAfterSubmit({ status: 'failed', error: new Error('offline') }, undefined)).toBe(false);
    expect(closesAfterSubmit({ status: 'skipped' }, undefined)).toBe(false);
  });
});

describe('firstField', () => {
  it('asks the form for its first enabled field, not a button', () => {
    let asked = '';
    const field = { name: 'code' } as unknown as HTMLElement;
    const form = {
      querySelector: (q: string) => {
        asked = q;
        return field;
      },
    } as unknown as ParentNode;
    expect(firstField(form)).toBe(field);
    expect(asked).toContain('input:not([type=hidden]):not(:disabled)');
    expect(asked).not.toContain('button');
    expect(firstField(null)).toBeNull();
  });
});

describe('formDialogTexts', () => {
  it('names the kit keys of Save, Cancel, the busy label, Close and the error toast', () => {
    expect(Object.values(formDialogTexts).every((k) => k.startsWith('formDialog.'))).toBe(true);
  });
});
