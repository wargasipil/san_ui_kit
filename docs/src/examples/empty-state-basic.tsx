import { EmptyState } from '@wargasipil/san-ui-kit';

// Without children, the indicator is an inbox icon and the title says
// "Nothing here yet" in the current language.
export default function EmptyStateBasic() {
  return (
    <EmptyState.Root>
      <EmptyState.Indicator />
      <EmptyState.Title />
    </EmptyState.Root>
  );
}
