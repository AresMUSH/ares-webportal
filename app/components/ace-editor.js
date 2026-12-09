import Component from '@ember/component';
import { edit } from 'ace-builds';
import 'ace-builds/src-noconflict/theme-cobalt';
import 'ace-builds/src-noconflict/mode-yaml';

export default Component.extend({
    mode: 'yaml',  // Can also be html_ruby, plain_text or markdown
    text: '',
    editorId: '',
    lines: 1,
    resetEditorCallback: null, // This is a callback we provide for manually setting the text without the user typing.
    
    onReset: function(text) {
      this.set('text', text);
      var editor = ace.edit(this.editorId);
      editor.setValue(this.text, -1);
    },
    
    didInsertElement: function() {
        this._super(...arguments);
        var editor = edit(this.editorId);
        editor.setTheme("ace/theme/cobalt");
        editor.setOption("minLines", this.lines);
        editor.setOption("maxLines", 30);
        
        editor.session.setUseWorker(false);
        editor.session.setMode(`ace/mode/${this.mode}`);
        editor.$blockScrolling = Infinity;
        let self = this;
        
        editor.getSession().on('change', function() {
            self.set('text', editor.getValue());
        }); 
        
        this.set('resetEditorCallback', function(text) { return self.onReset(text); });
    }
});
