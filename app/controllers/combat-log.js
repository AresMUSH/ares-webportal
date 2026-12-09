import Controller from '@ember/controller';
import { computed } from '@ember/object';
import { purify } from 'ares-webportal/helpers/purify';

export default Controller.extend({
  logText: computed('this.model.log', function() {
    return purify(this.model.log);
  }),    
});