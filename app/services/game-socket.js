import Service from '@ember/service';
import { service } from '@ember/service';
import { ansiFormat } from 'ares-webportal/helpers/ansi-format';
import AresConfig from 'ares-webportal/mixins/ares-config';

export default Service.extend(AresConfig, {
    session: service(),
    router: service(),
    flashMessages: service(),
    favicon: service(),
    
    socket: null,
    charId: null,
    callbacks: null,
    connected: false,
    lastActivity: null,
    connectionRetries: 0,
  
    init: function() {
      this._super(...arguments);
      this.set('callbacks', {});
      setInterval(() => {
        if (!this.isSocketReady()) {
          console.log("Socket dead. Reconnecting.");
          this.sessionStarted(this.charId);
        }
      }, 30000);
    },
      
    socketUrl() {
      let protocol = this.httpsEnabled ? 'wss' : 'ws';
      return `${protocol}://${this.mushHost}:${this.websocketPort}/websocket`;
    },
    
    isSocketReady() {
      return this.socket && this.socket.readyState == WebSocket.OPEN ? true : false;
    },
    
    checkSession(charId) {
        if (!this.isSocketReady() || (this.charId != charId)) {
            this.sessionStarted(charId);
        }        
    },    
    
    isWindowFocused() {
      return document.hasFocus();
    },
    
    highlightFavicon() {
      if (!this.isWindowFocused()) {
        this.favicon.changeFavicon(true);
      }
    },
    
    // Regular alert notification
    notify(msg) {
      
      var doc = new DOMParser().parseFromString(msg, 'text/html');
      var cleanMsg =  doc.body.textContent || "";

        if (this.browserNotification && this.get('browserNotification.permission') === "granted") {
            try {
              new Notification(`Activity in ${this.mushName}`, 
                {
                  icon: '/game/uploads/theme_images/notification.png',
                  badge: '/game/uploads/theme_images/notification.png',
                  body: cleanMsg,
                  tag: this.mushName,
                  renotify: true
                }
               ); 
            }
            catch(error) {
                // Do nothing.  Just safeguard against missing browser notification.
            }
        }         
        
       if (!this.isWindowFocused()) {
            this.favicon.changeFavicon(true);
        }
    },
    
    reconnect() {
      if (this.connectionRetries < 5) {
        this.set('connectionRetries', this.connectionRetries + 1);
        console.log(`Reconnecting websocket (${this.connectionRetries})`);
        this.sessionStarted(this.charId);
      }
    },
    
    cleanupSocket() {
      const oldSocket = this.socket;
      this.set('socket', null);
      
      oldSocket.onopen = null;
      oldSocket.onmessage = null;
      oldSocket.onclose = null;
      oldSocket.onerror = null;
      try {
        oldSocket.close();
      } catch(err) {
        // Socket closed already or never fully opened.
      }
      
    },
    
    sessionStarted(charId) {
      
      if (this.aresconfig === null) {
        console.log("Unable to open websocket - aresconfig is missing.");
        return;
      }
      
        let socket = this.socket;
        this.set('charId', charId);
                
        
        if (this.isSocketReady()) {
          console.log("Keeping socket.");
          this.handleConnect();
          return;
        } else if (this.socket) {
          console.log("Closing old socket.");
          this.cleanupSocket();
        }
                
        try
        {
            socket = new WebSocket(this.socketUrl());
            this.set('socket', socket);
            let self = this;
            socket.onopen = function() {
                self.handleConnect();
            };
            socket.onmessage = function(evt) {
                self.handleMessage(self, evt);
            };
            socket.onclose = function() {
              console.log("Websocket closed.");
              self.handleSocketClosed(self);
            };
            socket.onerror = function(evt) {
              console.log(evt);
              self.handleSocketClosed(self);
            };
            this.set('browserNotification', window.Notification || window.mozNotification || window.webkitNotification);
        
            if (this.browserNotification) {
                this.browserNotification.requestPermission();
            }
        }
        catch(error)
        {
            console.log(`Error loading websocket: ${error}`);
        }
    },
    
    sessionStopped() {
        this.set('charId', null);
        this.sendCharId();
        /*
        
        let socket = this.get('socket');
            if (socket) {
            socket.close();
            this.set('socket', null);
        }*/
    },
    
    sendCharId() {
      const auth = this.get('session.data.authenticated');
      const id = auth['id'] ? this.charId : null;
      
      let cmd = {
        'type': 'identify',
        'data': { 'id': id },
        'auth': auth,
        'api_key': this.apiKey,
      };
      let json = JSON.stringify(cmd);
      try {
        let socket = this.socket;
        if (socket) {
          socket.send(json); 
        }
      }
      catch(err) {
        // Socket closed already.
      }
       
    },
    
    removeCallback( notification ) {
      delete this.callbacks[notification];
    },
    
    setupCallback( notification, method ) {
      this.callbacks[notification] = method;
    },
    
    handleSocketClosed(self) {
      let message = 'Your connection to the game has been lost!  You will no longer see updates.  Try reloading the page.  If the problem persists, the game may be down.';
      self.cleanupSocket();
      self.notify(message, 10, 'error');
      self.set('connected', false);
      setTimeout(() => self.reconnect(), 10000);
    },
    
    handleConnect() {
      this.set('connected', true);
      this.set('lastActivity', new Date());
      this.set('connectionRetries', 0);      
      this.sendCharId();
    },
    
    updateNotificationBadge(count) {
      var notificationBadge = document.getElementById('notificationBadge');
      if (notificationBadge) {
        notificationBadge.textContent = (`${count}` === '0' ? '' : count);
      }
    },
    
    handleMessage(self, evt) {
        
        var data;
        
        try
        {
           data = JSON.parse(evt.data);
        }
        catch(e)
        {
            data = null;
        }
        
        if (!data) {
            return;
        }
        
        var recipient = data.args.character;
        var notification_type = data.args.notification_type;
        
        this.set('lastActivity', new Date());
        
        if (!recipient || recipient === self.get('charId')) {
            var notify = true;
            
            if (this.callbacks[notification_type]) {
              this.callbacks[notification_type](notification_type, data.args.message, data.args.timestamp);
              notify = false;
            }
            
            if (data.args.is_data) {
              notify = false;
            }
              
            if (notification_type == "notification_update") {
              this.updateNotificationBadge(data.args.message);
              notify = false;
            }
            
            if (notify) {
                var formatted_msg = ansiFormat(data.args.message);
              this.notify(formatted_msg);
            }
        }
        
    }
});
