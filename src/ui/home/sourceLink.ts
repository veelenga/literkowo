import { i18n } from '../../i18n/i18n';
import { SOURCE_URL } from '../../seo/site';
import { el } from '../dom';
import { icon } from '../icons';

export function sourceLink(): HTMLAnchorElement {
  const label = i18n.t.features.sourceCode.open;
  return el(
    'a',
    {
      class: 'corner-button source-link',
      href: SOURCE_URL,
      target: '_blank',
      rel: 'noopener',
      title: label,
      'aria-label': label,
    },
    icon('github', 'corner-icon'),
  );
}
