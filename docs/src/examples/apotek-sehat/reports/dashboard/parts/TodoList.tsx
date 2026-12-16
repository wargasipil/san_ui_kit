import { chakra, Text } from '@chakra-ui/react';
import { useT } from '@wargasipil/san-ui-kit';
import { ChevronRightIcon } from 'lucide-react';
import { hrefOf, sortTodos } from '../dashboard';
import type { Todo, Tone } from '../data';
import { shortMoney } from '../format';
import type { SdKey } from '../messages';

// The dot of each tone: red is urgent, amber soon, indigo information, grey
// a plain reminder.
const dot: Record<Tone, string> = { urgent: 'red.solid', soon: 'orange.solid', info: 'brand.solid', plain: 'gray.500' };

export interface TodoListProps {
  todos: readonly Todo[];
}

// TodoList is "Needs action" / "For this shift": one line per to-do, the
// urgent ones first, each with its coloured dot, its number and a link to
// the page where it is handled.
export function TodoList({ todos }: TodoListProps) {
  const words = useT<SdKey>();
  const { t } = words;
  if (todos.length === 0) {
    return (
      <Text textStyle="sm" color="ink.muted">
        {t('sd.todo.none')}
      </Text>
    );
  }
  return (
    <chakra.ul listStyleType="none" m="0" p="0" data-testid="todo-list">
      {sortTodos(todos).map((todo, i) => {
        const v = todo.value;
        const value = 'count' in v ? String(v.count) : 'money' in v ? shortMoney(words, v.money) : v.time;
        return (
          <chakra.li key={todo.id} borderTopWidth={i === 0 ? '0' : '1px'} borderColor="border">
            <chakra.a
              href={hrefOf(todo.link)}
              display="flex"
              alignItems="center"
              gap="2.5"
              py="2.5"
              color="ink"
              textStyle="sm"
              _hover={{ bg: 'bg.muted' }}
              data-tone={todo.tone}
              data-testid={`todo-${todo.id}`}
            >
              <chakra.span boxSize="2" rounded="full" flexShrink="0" bg={dot[todo.tone]} aria-hidden />
              <chakra.span flex="1" minW="0">
                {t(`sd.todo.${todo.id}` as SdKey)}
              </chakra.span>
              <chakra.span fontWeight="semibold" fontVariantNumeric="tabular-nums">
                {value}
              </chakra.span>
              <ChevronRightIcon size={16} aria-hidden />
            </chakra.a>
          </chakra.li>
        );
      })}
    </chakra.ul>
  );
}
