import Controller from '@ember/controller';
import { service } from '@ember/service';
import { reads } from '@ember/object/computed';

export default Controller.extend({
  gameApi: service(),
  
  message: reads('gameApi.lastErrorMessage')
  
});