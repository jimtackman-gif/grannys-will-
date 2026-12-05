/* Native iPhone features for Granny's Will (Capacitor).
   Does nothing in an ordinary browser. */
(function(){
  const C=window.Capacitor;
  if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
  const P=C.Plugins, H=P.Haptics, LN=P.LocalNotifications, App=P.App, SB=P.StatusBar, SS=P.SplashScreen;
  try{SB&&SB.setStyle({style:'DEFAULT'})}catch(e){}
  setTimeout(()=>{try{SS&&SS.hide()}catch(e){}},300);

  /* --- haptics: you feel every punch --- */
  let lastH=0;
  const buzz=(style)=>{const t=Date.now();if(t-lastH<60||!H)return;lastH=t;
    try{style==='ok'?H.notification({type:'SUCCESS'}):style==='warn'?H.notification({type:'WARNING'}):H.impact({style})}catch(e){}};
  if(typeof window.sfx==='function'){const o=window.sfx;window.sfx=function(k){
    if(k==='win')buzz('ok');else if(k==='bad')buzz('warn');else if(k==='hit'||k==='door')buzz('MEDIUM');else if(k==='coin'||k==='pick')buzz('LIGHT');
    return o.apply(this,arguments)}}
  if(typeof window.thump==='function'){const o=window.thump;window.thump=function(){buzz('HEAVY');return o.apply(this,arguments)}}
  if(typeof window.spawnKin==='function'){const o=window.spawnKin;window.spawnKin=function(){buzz('warn');return o.apply(this,arguments)}}

  /* --- notifications: the relatives are at the door --- */
  const NAMES=()=>{try{const n=JSON.parse(localStorage.getItem('mormor-names'))||{};return n}catch(e){return{}}};
  const msgs=()=>{const n=NAMES();const r=n.roger||'Roger',g=n.gunilla||'Gloria',b=n.bengt||'Brad',s=n.sten||'Stan';return[
    [`🚪 Cousin ${r} is at Granny's door!`,'He brought flowers. And a pen. Hurry before she signs anything.'],
    [`💼 Aunt ${g} is "just visiting"`,'She has a form in her handbag. Granny needs you.'],
    [`📈 ${b} is pitching BradCoin to Granny`,'400 % returns, he says. Get over there.'],
    [`🐈 Mittens is hungry`,'And she remembers who forgot her last time.'],
    [`👵 Granny misses you`,`"${s} called again. Asked about the bank. Are you coming by?"`]]};
  let asked=false;
  async function ensurePerm(){if(!LN)return false;try{let p=await LN.checkPermissions();
    if(p.display==='prompt'&&!asked){asked=true;p=await LN.requestPermissions()}return p.display==='granted'}catch(e){return false}}
  async function schedule(){if(!(await ensurePerm()))return;
    const m=msgs(),now=Date.now(),list=[];
    const pick=i=>m[i%m.length];
    // one nudge after 4 hours, then one each evening at 18:30 for 3 days
    const a=pick(Math.floor(Math.random()*m.length));
    list.push({id:101,title:a[0],body:a[1],schedule:{at:new Date(now+4*3600e3)}});
    for(let d=1;d<=3;d++){const t=new Date();t.setDate(t.getDate()+d);t.setHours(18,30,0,0);const x=pick(d+1);
      list.push({id:110+d,title:x[0],body:x[1],schedule:{at:t}})}
    try{await LN.cancel({notifications:[101,111,112,113].map(id=>({id}))});await LN.schedule({notifications:list})}catch(e){}}
  async function clear(){try{LN&&await LN.cancel({notifications:[101,111,112,113].map(id=>({id}))})}catch(e){}}
  // ask for permission after the player has played a little, not on first launch
  setTimeout(ensurePerm,90e3);
  App&&App.addListener('appStateChange',({isActive})=>{isActive?clear():schedule()});
})();
