import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type ReactNode, type Ref, useEffect, useId, useLayoutEffect, useRef } from 'react';
import { useFormPage } from '../context';

export interface FormPageSectionProps extends Omit<HTMLChakraProps<'section'>, 'title' | 'id'> {
  // id names the section (unique in the form); it is also the element's id.
  id: string;
  title: string;
  // optional marks a section the user may leave empty: "(optional)".
  optional?: boolean;
  // errors is how many fields of the section need an answer now.
  errors?: number;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

const useIsoLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

// Section is one card of the form with its title. It tells the page its
// title, whether it is optional and its error count, so FormPage.Nav lists
// it without props.
export function Section({ id, title, optional = false, errors = 0, children, css, ref, ...rest }: FormPageSectionProps) {
  const { register, unregister, texts, styles } = useFormPage();
  const el = useRef<HTMLElement | null>(null);
  const titleId = `${useId()}-title`;

  useIsoLayoutEffect(() => {
    register({ id, title, optional, errors }, el.current);
  }, [register, id, title, optional, errors]);
  useIsoLayoutEffect(() => () => unregister(id), [unregister, id]);

  const setEl = (node: HTMLElement | null) => {
    el.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <chakra.section
      ref={setEl}
      id={id}
      aria-labelledby={titleId}
      data-section-id={id}
      data-errors={errors > 0 ? errors : undefined}
      data-testid="form-page-section"
      css={[styles.section, css]}
      {...rest}
    >
      <chakra.h2 id={titleId} tabIndex={-1} data-section-title="" css={styles.sectionTitle}>
        {title}
        {optional && <chakra.span css={styles.sectionOptional}>{texts.text('optional')}</chakra.span>}
      </chakra.h2>
      <chakra.div css={styles.sectionBody}>{children}</chakra.div>
    </chakra.section>
  );
}
