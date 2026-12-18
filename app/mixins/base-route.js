import Mixin from '@ember/object/mixin';
import { action } from '@ember/object';
import { service } from '@ember/service';

/* ROUTE HIERARCHY:

    BaseRoute - parent for all
      - DefaultRoute  (basic, authentication not required)
      - AuthenticatedRoute (authentication required)
      - RestrictedRoute (is_admin or is_coder privs required)
      - UnauthenticatedRoute (cannot be authenticated - i.g., login or register)
*/

export default Mixin.create({
  
    router: service(),
    
    resetController: function(controller, isExiting) {
      this._super.apply(this, arguments);

      if (isExiting) {
        if (controller.resetOnExit) {
          controller.resetOnExit();
        }          
      }
    },
    
    // Reloads the current model and its children.
    @action
    reloadModel() {
      this.refresh();
    },
    
    
    // Reloads ALL models in the current chain, from the application on down. This is costly,
    // so it's better to use reloadModel when you know you only need to update the current route.
    // For ex: If reloading route data in response to a button click, you probably don't need to
    // update the sidebar, navbar, etc.
    @action
    reloadAllModels() {
      this.router.refresh();
    }
});
