import Controller from '@ember/controller';
import { service } from '@ember/service';
import { action } from '@ember/object';

export default Controller.extend({
  name: '',
  password: '',
  turnstileResponse: '',
  session: service(),
  flashMessages: service(),
  router: service(),
  queryParams: [ 'redirect' ],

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
  login() {
    this.session.authenticate('authenticator:ares', { name: this.name, password: this.password, turnstile: this.turnstileResponse })
    .then(() => {
                 
      if (this.get('model.error')) {
        return;  // Authenticate does the error printing
      }
                 
      this.set('name', '');
      this.set('password', '');
                 
      if (this.redirect) {
        this.router.transitionTo(this.redirect);
      }
      else {
        this.router.transitionTo('home');
      }
    });
  }
});