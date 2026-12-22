import { helper } from '@ember/component/helper';
import { purify } from 'ares-webportal/helpers/purify';
import { AnsiUp } from 'ansi_up';

// Use classes for the fansi palette instead of truecolor styles.
export class AresAnsiUp extends AnsiUp {
  constructor() {
    super();
    this.palette_256.forEach((c, i) => { if (i >= 16) c.class_name = `ansi-palette-${i}`; });
  }
}

export function ansiFormat(text) {
  
  const ansi_up = new AresAnsiUp();
  ansi_up.use_classes = true;
  // Not needed because we're doing our own purify
  ansi_up.escape_html = false;

  const ansi_html = ansi_up.ansi_to_html(text)
  const safe_html = purify(ansi_html);
  return safe_html;
}

export default helper(ansiFormat);
