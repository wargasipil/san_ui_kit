import { useFormPage } from '../context';
import { NavChips } from './NavChips';
import { NavRail } from './NavRail';

// Nav is the list of the form's sections. It needs no props: every
// FormPage.Section registers itself. From `md` on it is the rail on the
// left; on phones, the row of chips under the top bar.
export function Nav() {
  const { layout } = useFormPage();
  return layout === 'phone' ? <NavChips /> : <NavRail />;
}
