import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { useStyles } from '../context';

export interface DetailPageDocumentProps extends HTMLChakraProps<'div'> {
  // side holds the totals, the payment and the info cards, on the right.
  side?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

// Document is the body of a document's page (a sale, a purchase order, a
// prescription; Detail pages rule 2): one page without tabs, its children
// (the lines, in DetailPage.Card) on the left and `side` (totals, payment,
// info) on the right. Below `lg` the side follows the lines.
//
//   <DetailPage.Root tabs={[]}>
//     <DetailPage.Header … />
//     <DetailPage.Document side={<><DetailPage.Card title="Payment">…</DetailPage.Card></>}>
//       <DetailPage.Card title="Items" count="6">…lines…</DetailPage.Card>
//     </DetailPage.Document>
//   </DetailPage.Root>
export function DetailPageDocument({ side, children, css, ...rest }: DetailPageDocumentProps) {
  const styles = useStyles();
  return (
    <chakra.div css={[styles.document, css]} data-testid="detail-document" {...rest}>
      <chakra.div css={styles.documentMain}>{children}</chakra.div>
      {side && (
        <chakra.div css={styles.documentSide} data-testid="detail-document-side">
          {side}
        </chakra.div>
      )}
    </chakra.div>
  );
}
