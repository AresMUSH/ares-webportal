import Controller from '@ember/controller';
import { service } from '@ember/service';
import { action } from '@ember/object';

export default Controller.extend({
  name: '',
  password: '',
  confirmPassword: '',
  turnstileResponse: '',
  session: service(),
  flashMessages: service(),
  gameApi: service(),
  router: service(),
  
  resetOnExit: function() {
    this.set('name', '');
    this.set('password', '');
    this.set('confirmPassword', '');
    this.set('turnstileResponse', '');
  },
  
  @action
  setTurnstileReset(callback) {
    this.set('turnstileReset', callback);
  },
   
  @action
  register() {
            
    this.gameApi.requestOne('register', 
    { 
      name: this.name, 
      password: this.password, 
      confirm_password: this.confirmPassword, 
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
      this.flashMessages.success("Your character has been created.");
      this.session.authenticate('authenticator:ares', { name: this.name, password: this.password})
      .then(() => {
                 
        if (this.get('model.error')) {
          return;  // Authenticate does the error printing
        }
                 
        this.set('name', '');
        this.set('password', '');

        this.router.transitionTo('home');
      });
      
    });
  }
});