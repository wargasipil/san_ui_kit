import { mergeMessages, type Messages } from '@wargasipil/san-ui-kit';
import { demoMessages } from './demoMessages';
import { siteMessages } from './messages';

// Every text of the docs site, for its SanProvider: the site's own (navigation,
// header), the small examples' (demoMessages) and each app page example's own
// (docs/src/templates/<name>/messages.ts, picked up by file name).
type Dicts = Partial<Record<'en' | 'id', Messages>>;
const templateMessages = import.meta.glob<Dicts>('./templates/*/messages.ts', { eager: true, import: 'messages' });

export const docsMessages = mergeMessages(siteMessages, demoMessages, ...Object.values(templateMessages));
