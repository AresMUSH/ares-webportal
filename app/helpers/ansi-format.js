import { helper } from '@ember/component/helper';
import { purify } from 'ares-webportal/helpers/purify';

export function ansiFormat(params, hash) {
    let text = `${hash.text}`;
    return ansi_up.ansi_to_html(purify(text), { use_classes: true });
}

export default helper(ansiFormat);
