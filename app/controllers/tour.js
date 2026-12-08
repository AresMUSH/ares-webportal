import Controller from '@ember/controller';
import { service } from '@ember/service';
import { action } from '@ember/object';

export default Controller.extend({
  turnstileResponse: '',
  session: service(),
  flashMessages: service(),
  gameApi: service(),
  router: service(),
  
  resetOnExit: function() {
    this.set('turnstileResponse', '');
  },
  
  @action
  setTurnstileReset(callback) {
    this.set('turnstileReset', callback);
  },
  
  @action
  tour() {
            
    this.gameApi.requestOne('tour', 
    { 
      turnstile: this.turnstileResponse
    }, null)
    .then((response) => {    
      if (response.error) {           
        if (this.turnstileReset) { 
          this.set('turnstileResponse', '');
          this.turnstileReset();
        }
             
        return;
      }                
      this.flashMessages.success(`Your character name is ${response['name']} and password ${response['password']}.`);
      
      this.session.authenticate('authenticator:ares', { name: response['name'], password: response['password'] })
      .then(() => {
                 
        this.router.transitionTo('play');
        
      });
      
    });
  }
});