import Route from '@ember/routing/route';
import { service } from '@ember/service';
import { action } from '@ember/object';

export default Route.extend({
  gameApi: service(),
  
  activate: function() {
      this.controllerFor('application').set('hideSidebar', true);
  },

  @action 
  willTransition(transition) {
      this.controllerFor('application').set('hideSidebar', false);
  },
  
  @action
  didTransition(transition) {
    this.gameApi.set('errorHandlingInProgress', false);
    
  }
});
