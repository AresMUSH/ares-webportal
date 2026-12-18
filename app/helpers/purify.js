import { helper } from '@ember/component/helper';
import DOMPurify from 'dompurify';


export function purify(text) {
  const allowed_iframes = [ "https://www.youtube.com", "https://www.youtube-nocookie.com", "https://open.spotify.com"];
    
  DOMPurify.addHook(
    'afterSanitizeAttributes',
    function (currentNode, hookEvent, config) {
      if ((currentNode.tagName || '').toLowerCase() !== 'iframe') return;
      
      const source = currentNode.getAttribute('src');
      if (!allowed_iframes.some(f => source.startsWith(f))) {
        currentNode.remove();
        return;
      }

      currentNode.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
      currentNode.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    }
  );
  
  let safe_html = DOMPurify.sanitize(text, {
      ADD_ATTR: ['target'],
      ADD_TAGS: ['iframe'],
      FORBID_TAGS: ['style', 'form'],
      FORBID_ATTR: ['style']
    });
    return safe_html;
}

export default helper(purify);
