import { Card, Heading } from '@chakra-ui/react';
import type { ReactNode } from 'react';

// Section is one titled block of the detail page, on the surface colour.
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card.Root variant="outline" bg="surface">
      <Card.Header pb="0">
        <Heading as="h2" size="md" color="ink">
          {title}
        </Heading>
      </Card.Header>
      <Card.Body>{children}</Card.Body>
    </Card.Root>
  );
}
