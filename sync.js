(function(){
  var c=window.FIREBASE_CONFIG;
  if(!c||!c.apiKey)return;
  var R=window.CredorSync={user:null,msg:''},db,auth,timer,B='https://www.gstatic.com/firebasejs/10.12.2/';
  function native(){return !!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())}
  function plug(){return (window.Capacitor&&((Capacitor.Plugins&&Capacitor.Plugins.FirebaseAuthentication)||(Capacitor.registerPlugin&&Capacitor.registerPlugin('FirebaseAuthentication'))))||null}
  function load(u){return new Promise(function(ok,er){var s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=er;document.head.appendChild(s)})}
  function say(m){R.msg=m;if(typeof render=='function')render()}
  load(B+'firebase-app-compat.js').then(function(){return Promise.all([load(B+'firebase-auth-compat.js'),load(B+'firebase-firestore-compat.js')])}).then(function(){
    firebase.initializeApp(c);auth=firebase.auth();db=firebase.firestore();
    auth.onAuthStateChanged(function(u){R.user=u;if(u)pull();else say('')});
  }).catch(function(){say('Sem conexão com o login.')});
  function ref(){return db.collection('users').doc(R.user.uid)}
  function pull(){
    ref().get().then(function(d){
      var loc=S.updated||0,rem=d.exists?(d.data().updated||0):0;
      if(rem>loc){applyRemote(JSON.parse(d.data().data),rem);say('Dados sincronizados.')}
      else{doPush();say('Dados salvos na nuvem.')}
    }).catch(function(){say('Falha ao sincronizar.')});
  }
  function doPush(){ref().set({data:JSON.stringify(S),updated:S.updated||Date.now()}).catch(function(){say('Falha ao salvar na nuvem.')})}
  R.push=function(){if(!R.user||!db)return;clearTimeout(timer);timer=setTimeout(doPush,1500)};
  R.login=function(){
    if(!auth){say('Aguarde o carregamento e tente de novo.');return}
    if(native()){
      var P=plug();
      if(!P){say('O login com Google ainda não está disponível neste app Android.');return}
      P.signInWithGoogle().then(function(r){
        var t=r&&r.credential&&r.credential.idToken;if(!t)throw new Error('sem token');
        return auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(t));
      }).catch(function(){say('Não foi possível entrar. Confira o SHA-1 e o google-services.json.')});
    }else{
      auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(function(){say('Não foi possível entrar.')});
    }
  };
  R.can=function(){return !native()||!!plug()};
  R.out=function(){var P=native()?plug():null;if(P&&P.signOut)P.signOut().catch(function(){});auth.signOut()};
  R.ui=function(){return '<h2>Conta</h2><div class="r"><div><b>'+(R.user?E(R.user.email||'Conectado'):'Sem login')+'</b><div class="mu">'+(R.msg||(R.user?'Seus dados ficam salvos na nuvem.':'Entre para guardar seus dados na nuvem.'))+'</div></div>'+((R.user||R.can())?'<button class="pri" data-a="'+(R.user?'gout':'gin')+'">'+(R.user?'Sair':'Entrar com Google')+'</button>':'')+'</div>'};
})();
