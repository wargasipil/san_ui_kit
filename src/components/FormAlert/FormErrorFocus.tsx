import { chakra } from '@chakra-ui/react';
import { useRef } from 'react';
import { useErrorFocus } from './focus';

// FormErrorFocus moves the focus to the first invalid field of the form it
// sits in, each time `errorKey` changes to a non-empty value and after each
// submit that ends with the errors still there. Use it for field errors that
// come without a FormAlert (a FormAlert does this itself):
//
//   <SanForm onSubmit={submit} noValidate>
//     <FormErrorFocus errorKey={Object.keys(errors).join()} />
//     ...
//   </SanForm>
export function FormErrorFocus({ errorKey }: { errorKey: string | undefined }) {
  const ref = useRef<HTMLSpanElement>(null);
  useErrorFocus(ref, errorKey || undefined, false);
  return <chakra.span ref={ref} hidden data-form-error-focus="" />;
}
