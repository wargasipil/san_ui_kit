import { Button } from '@chakra-ui/react';
import { EmptyState, notify } from '@wargasipil/san-ui-kit';
import { PlusIcon, WorkflowIcon } from 'lucide-react';

export default function EmptyStateAction() {
  return (
    <EmptyState
      icon={<WorkflowIcon />}
      title="No workflows yet"
      description="A workflow runs steps on a schedule or when an event arrives."
      action={
        <Button size="sm" colorPalette="brand" onClick={() => notify('Workflow created', 'success')}>
          <PlusIcon />
          New workflow
        </Button>
      }
    />
  );
}
