import Component from '@ember/component';
import { action } from '@ember/object';

export default Component.extend({
  tagName: '',
  widgetId: '',

  didInsertElement: function () {
    this._super(...arguments);
    
    this.onResetAvail(this.resetTurnstile);
    let args = {
        sitekey: this.sitekey,
        callback: this.turnstileCallback
      };
    const id = turnstile.render("#turnstile-widget", args);
    this.set('widgetId', id);
  },
  
  didDestroyElement: function() {
    this._super(...arguments);
    
    turnstile.remove(this.widgetId);
  },
  
  @action
  turnstileCallback(response) {
    this.set('response', response);
  },
  
  @action
  resetTurnstile() {
    turnstile.reset(this.widgetId);
  }
  
});
