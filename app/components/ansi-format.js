import Component from '@ember/component';
import { computed } from '@ember/object';
import { purify } from 'ares-webportal/helpers/purify';

export default Component.extend({
  tagName: 'span',
  
  ansiText: computed('text', function() {
    return ansi_up.ansi_to_html(purify(this.text), { use_classes: true });
  })
});