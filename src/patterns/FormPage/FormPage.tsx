import { Nav } from './parts/Nav';
import { Root } from './parts/Root';
import { SaveBar } from './parts/SaveBar';
import { Section } from './parts/Section';

// FormPage is a big form on its own page (guidelines section 6, "Creating
// things", rule 5): one long page of section cards, the list of sections on
// the left (the one in view lights up; a section with errors is red with its
// count), and a save bar stuck to the bottom with Cancel, "Save and add
// another" and Save. Editing uses the same page, filled in.
//
//   <AppShell.Page width="detail" back="/products" bottomBar={false}>
//     <PageHeader.Root> <PageHeader.Back /> <PageHeader.Title>Add medicine</PageHeader.Title> </PageHeader.Root>
//     <FormPage.Root title="Add medicine" dirty={dirty} onSubmit={async ({ data, andNew }) => {
//         const errors = check(data); setErrors(errors);
//         if (hasErrors(errors)) return false;          // the page goes to the first section with errors
//         await save(data);
//         if (!andNew) openProduct();
//       }}>
//       <FormPage.Nav />
//       <FormPage.Section id="info" title="Information" errors={errors.info}> ...fields... </FormPage.Section>
//       <FormPage.Section id="stock" title="Opening stock" optional> ... </FormPage.Section>
//       <FormPage.SaveBar onCancel={back} onSaveAndNew={clearForm} />
//     </FormPage.Root>
//   </AppShell.Page>
//
// While onSubmit runs, the pressed button shows only a spinner and every
// field and button is locked; when it rejects, the form unlocks and an error
// toast says what failed (guidelines, "Loading"). Below `md` the form is full
// screen: a back arrow (Cancel) and the title in its top bar, the sections
// as chips, and a bar stuck to the bottom with the summary line and at most
// two buttons (the secondary action, else "Save and add another", on the
// left; Save on the right). `summary={{ label, value }}` on the save bar
// adds a total ("Total 2 items", "Rp 4.080.000") on both layouts.
//
// Each part is its own file in parts/; the sections' list and scroll-spy are
// in useSections.ts, the save in useSubmit.ts, the pure logic in logic.ts,
// the texts in texts.ts. Its looks are the `sanFormPage` slot recipe.

export { type FormPageState, useFormPage } from './context';
export type { FormPageRootProps } from './parts/Root';
export type { FormPageSaveBarProps, FormPageSecondaryAction } from './parts/SaveBar';
export type { FormPageSummary } from './parts/Summary';
export type { FormPageSectionProps } from './parts/Section';
export type { FormPageSubmitDetails } from './useSubmit';

export const FormPage = { Root, Nav, Section, SaveBar };
