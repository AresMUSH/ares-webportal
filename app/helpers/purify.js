import { helper } from '@ember/component/helper';
import DOMPurify from 'dompurify';


export function purify(text) {
  let safe_html = DOMPurify.sanitize(text, {
      ADD_ATTR: ['target'],
      FORBID_TAGS: ['style', 'form'],
      FORBID_ATTR: ['style']
    });
    return safe_html;
}

export default helper(purify);
