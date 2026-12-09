import { helper } from '@ember/component/helper';
import { purify } from 'ares-webportal/helpers/purify';
import { AnsiUp } from 'ansi_up';

export function ansiFormat(text) {
  const ansi_up = new AnsiUp();
  ansi_up.use_classes = true;
  // Not needed because we're doing our own purify
  ansi_up.escape_html = false;

  const ansi_html = ansi_up.ansi_to_html(text)
  const safe_html = purify(ansi_html);
  return safe_html;
}

export default helper(ansiFormat);
