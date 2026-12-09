import Component from '@ember/component';
import { computed } from '@ember/object';
import { purify } from 'ares-webportal/helpers/purify';
import { ansiFormat } from 'ares-webportal/helpers/ansi-format';

export default Component.extend({
  tagName: 'span',
  
  ansiText: computed('text', function() {
    return ansiFormat(this.text);
  })
});