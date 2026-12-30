'use strict';
(()=>{
  const el=document.getElementById('offlineStatus'), install=document.getElementById('install');
  let promptEvent=null, installed=false, prompting=false;
  const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  function installText(){
    const done=installed||standalone();
    install.textContent=done?'설치 완료':'홈 화면에 설치';
    install.disabled=done||prompting;
  }
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();promptEvent=event;installed=false;installText();
  });
  window.addEventListener('appinstalled',()=>{installed=true;promptEvent=null;installText();});
  install.addEventListener('click',async()=>{
    if(installed||standalone()||prompting)return;
    if(!promptEvent){window.showGameInstallHelp();return;}
    const current=promptEvent;promptEvent=null;prompting=true;installText();
    try {
      // Invoke the browser's native installation dialog in this click gesture.
      await current.prompt();
      await current.userChoice;
    }catch(e){window.showGameInstallHelp();}
    finally{prompting=false;installText();}
  });
  installText();
  function setStatus(text,ready=false){el.textContent=text;el.classList.toggle('ready',ready);}
  if(!('serviceWorker' in navigator)||!window.isSecureContext){setStatus('설치용 HTTPS 필요');return;}
  let checkId=0;
  function checkReady(){
    const worker=navigator.serviceWorker.controller;
    if(!worker){setStatus('오프라인 준비 중');return;}
    const id=++checkId,channel=new MessageChannel();
    const finish=(message,ready=false)=>{clearTimeout(timeout);channel.port1.close();if(id===checkId)setStatus(message,ready);};
    const timeout=setTimeout(()=>finish('오프라인 확인 필요'),10000);
    channel.port1.onmessage=event=>{const ready=!!(event.data&&event.data.ready);finish(ready?'오프라인 준비 완료':'오프라인 캐시 준비 필요',ready);};
    try{worker.postMessage('CHECK_OFFLINE',[channel.port2]);}catch(e){finish('오프라인 확인 필요');}
  }
  navigator.serviceWorker.addEventListener('controllerchange',checkReady);
  window.addEventListener('online',checkReady);
  if(navigator.serviceWorker.controller)checkReady();
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(checkReady).catch(()=>{if(navigator.serviceWorker.controller)checkReady();else setStatus('오프라인 준비 실패');});
})();
