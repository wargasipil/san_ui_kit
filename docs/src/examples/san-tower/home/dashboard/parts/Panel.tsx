import { Card, Heading, Text } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface PanelProps extends Omit<Card.RootProps, 'title'> {
  title: string;
  hint?: string;
  // action sits at the bottom of the card.
  action?: ReactNode;
}

// Panel is one titled card of the dashboard.
export function Panel({ title, hint, action, children, ...rest }: PanelProps) {
  return (
    <Card.Root variant="outline" bg="surface" {...rest}>
      <Card.Header pb="0">
        <Heading as="h2" size="md" color="ink">
          {title}
        </Heading>
        {hint && (
          <Text fontSize="sm" color="ink.muted">
            {hint}
          </Text>
        )}
      </Card.Header>
      <Card.Body>{children}</Card.Body>
      {action && <Card.Footer pt="0">{action}</Card.Footer>}
    </Card.Root>
  );
}
