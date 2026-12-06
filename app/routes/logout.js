import Route from '@ember/routing/route';
import { service } from '@ember/service';

export default Route.extend({
    session: service(),
    flashMessages: service(),
    router: service(),
    
    beforeModel: function() {
        this.session.invalidate();
        this.router.transitionTo('home');
    }
});
