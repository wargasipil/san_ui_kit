import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

// The Storybook sidebar shows the kit's name instead of the Storybook logo.
addons.setConfig({
  theme: create({ base: 'light', brandTitle: 'San UI Kit', brandUrl: 'https://github.com/wargasipil/san_ui_kit' }),
});
