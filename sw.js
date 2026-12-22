/* GameCash MG : actualisation rapide même sur un réseau lent.
   Page : réseau d'abord ; si la réponse tarde plus de 2,5 s, la dernière copie s'affiche
   et la nouvelle se télécharge en arrière-plan. Les données Supabase ne sont jamais mises en cache. */
var CACHE="gc-v3",WAIT=2500;
var LIB="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";

self.addEventListener("install",function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(["/",LIB].map(function(u){return c.add(u).catch(function(){})}));
  }));
});

self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(n){return n!==CACHE}).map(function(n){return caches.delete(n)}));
  }).then(function(){return self.clients.claim()}));
});

self.addEventListener("fetch",function(e){
  var r=e.request;
  if(r.method!=="GET")return;
  var u=new URL(r.url);

  if(r.mode==="navigate"&&u.origin===self.location.origin&&(u.pathname==="/"||u.pathname==="/index.html")){
    var net=fetch(r).then(function(res){
      if(!res.ok)return res;
      var copy=res.clone();
      return caches.open(CACHE).then(function(c){return c.put("/",copy)}).catch(function(){}).then(function(){return res});
    });
    e.waitUntil(net.catch(function(){}));
    e.respondWith(caches.match("/").then(function(old){
      if(!old)return net;
      return new Promise(function(done){
        var t=setTimeout(function(){done(old.clone())},WAIT);
        net.then(function(res){clearTimeout(t);done(res.ok?res:old.clone())},function(){clearTimeout(t);done(old.clone())});
      });
    }));
    return;
  }

  if(r.url===LIB){
    e.respondWith(caches.match(LIB).then(function(old){
      return old||fetch(r).then(function(res){
        if(res.ok||res.type==="opaque"){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(LIB,copy)})}
        return res;
      });
    }));
  }
});
