import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
let html=fs.readFileSync(path.join(root,'ios-web/source/hanbal.html'),'utf8');
const sha=crypto.createHash('sha256').update(html).digest('hex');
if(sha!=='2532a33c586f02b8e3a22c1d438bb51f618066ea735b51d0a25920b44eb82a53')throw Error('Review changed upstream before transforming');
function range(start,end,replacement){const a=html.indexOf(start),b=html.indexOf(end,a+start.length);if(a<0||b<0)throw Error('Source boundary absent: '+start);html=html.slice(0,a)+replacement+html.slice(b);}
range('<script type="module">','</script>','<script>\n// First iOS release: records stay on this device.\n');
range('async function submitScore(){','// 광고(AdMob 리워드)',`async function submitScore(){}
async function renderLB(){
  const el=document.getElementById('lbList');if(!el)return;
  el.innerHTML='<div>'+esc(getName())+'</div><div>최고 점수 '+best+' · 최다 처치 '+bestKills+'</div><div style="opacity:.6">이 기기에 저장된 개인 기록</div>';
}
`);
// iOS 광고: 원본의 AdMob 코드를 그대로 쓰되 광고 단위만 iOS 것으로 바꾸고, 초기화 전에 추적 동의(ATT)를 묻는다.
// HANBAL_IOS_TEST_ADS=1 로 빌드하면 구글 공식 테스트 광고만 나온다(시뮬레이터·개발 기기 확인용). 스토어 빌드는 이 값 없이 빌드한다.
const testAds=process.env.HANBAL_IOS_TEST_ADS==='1';
function swap(from,to){const n=html.split(from).length-1;if(n!==1)throw Error('Ad transform expected exactly one match, found '+n+': '+from.slice(0,48));html=html.replace(from,()=>to);}
swap("const AD_USE_TEST=false;","const AD_USE_TEST="+testAds+";");
swap("const AD_REWARD_REAL='ca-app-pub-9017259597860535/3081347454';","const AD_REWARD_REAL='ca-app-pub-9017259597860535/1017953522';");
swap("const AD_BANNER_REAL='ca-app-pub-9017259597860535/6637217576';","const AD_BANNER_REAL='ca-app-pub-9017259597860535/2192093534';");
swap("const AD_INTER_REAL='ca-app-pub-9017259597860535/5835788710';","const AD_INTER_REAL='ca-app-pub-9017259597860535/2331035198';");
swap("const AD_REWARD_TEST='ca-app-pub-3940256099942544/5224354917';","const AD_REWARD_TEST='ca-app-pub-3940256099942544/1712485313';");
swap("const AD_BANNER_TEST='ca-app-pub-3940256099942544/6300978111';","const AD_BANNER_TEST='ca-app-pub-3940256099942544/2934735716';");
swap("const AD_INTER_TEST='ca-app-pub-3940256099942544/1033173712';","const AD_INTER_TEST='ca-app-pub-3940256099942544/4411468910';");
// iOS 플러그인은 배너를 이미 안전 영역 위에 붙이므로, 원본의 홈 인디케이터 여백을 더하면 배너가 그만큼 떠 버린다.
swap("position:'BOTTOM_CENTER', margin:safeBottomInset(),","position:'BOTTOM_CENTER', margin:0,");
swap("await C.Plugins.AdMob.initialize({initializeForTesting:AD_USE_TEST});",// 앱이 아직 활성 상태가 아닐 때 요청하면 iOS 는 창을 띄우지 않고 '미결정'으로 바로 돌려준다(App Review 2.1 반려 사유).
// 화면이 보인 뒤 1초 기다렸다 묻고, 여전히 '미결정'이면 다시 묻는다. 광고 초기화는 답을 받은 뒤에만 한다.
"try{ for(let i=0;i<8;i++){ const ts=await C.Plugins.AdMob.trackingAuthorizationStatus(); if(!ts||ts.status!=='notDetermined') break; if(document.visibilityState!=='visible') await new Promise(r=>document.addEventListener('visibilitychange',r,{once:true})); await new Promise(r=>setTimeout(r,1000)); await C.Plugins.AdMob.requestTrackingAuthorization(); } }catch(e){} await C.Plugins.AdMob.initialize({initializeForTesting:AD_USE_TEST});");
// 전면광고는 3판마다지만 판이 짧으면 너무 잦다. 최소 60초 간격을 둔다(안드로이드 v2.5 와 같은 취지).
swap("async function showInterstitial(){ const C=window.Capacitor;","let lastInterTs=0;\nasync function showInterstitial(){ const _now=Date.now(); if(_now-lastInterTs<60000) return; lastInterTs=_now; const C=window.Capacitor;");
range('<div id="dev">','<script>\nconst cv','');
range('// ---- 개발자 모드 ----','// ---- input ----',"const devGod=false,devAuto=false,devSlowF=1,devForce='';\n");
for(const line of [
 "document.getElementById('title').onclick=devTryOpen;",
 "document.getElementById('devClose').onclick=closeDev;",
 "document.getElementById('devGo').onclick=devSubmit;",
 "document.getElementById('devCancel').onclick=closeDev;",
 "document.getElementById('devPass').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); devSubmit(); } });"
]){if(!html.includes(line))throw Error('Missing expected debug handler');html=html.replace(line,'');}
html=html.replace("const VER='v1.3 · 슬롯·게이트 구조물 · 내부 도구';","const VER='v1.1';");
html=html.replace('id="title" style="pointer-events:auto;cursor:pointer"','id="title"');
html=html.replace('🏆 리더보드 <span','🏆 개인 기록 <span');
html=html.replace("const SPR_CDN='https://seungiljang.github.io/games/assets/hanbal/';",'');
html=html.replace("if(stage++===0) img.src=SPR_CDN+name+'.png?v='+SPR_VER; else delete SPR[name];",'delete SPR[name];');
html=html.replace("if(stage++===0) img.src=SPR_CDN+name+'.png?v='+SPR_VER; else SPR_MISS[name]=1;",'SPR_MISS[name]=1;');
html=html.replaceAll('system-ui','HanbalSans,system-ui');
// Native WKWebView safe-area values can arrive after the initial resize.
// Refresh the HUD inset from the actual CSS environment before drawing.
html=html.replace('function drawHUD(){',"function drawHUD(){\n  safeTop=parseFloat(getComputedStyle(_safeProbe).paddingTop)||0;");
// Simulator/device emoji fonts are not consistently available. Keep the existing
// semantic labels and use bundled-font geometric HUD symbols instead of tofu.
for(const [emoji,symbol] of Object.entries({'🪙':'◆','🏆':'★','🎯':'◎','🔒':'◇','❓':'?','✏️':'','❤️':'●','🛡️':'◇','🛡':'◇','🔥':'▲','🎁':'◆','🔫':'','💣':'●','🥇':'1','🥈':'2','🥉':'3','🎬':'▶','✨':'★','⚡':'▲','⚠️':'!','⚠':'!'}))html=html.replaceAll(emoji,symbol);
html=html.replace('</style>',`\n@font-face{font-family:HanbalSans;src:url('NotoSansKR.ttf') format('truetype');font-weight:100 900;font-display:block}
button,input,select,textarea{font-family:HanbalSans,'Apple Color Emoji',-apple-system,system-ui,sans-serif}
html,body{font-family:HanbalSans,'Apple Color Emoji',-apple-system,system-ui,sans-serif}
#iosServiceLinks{display:flex;justify-content:center;gap:16px;flex-wrap:wrap;pointer-events:auto;margin:18px 0 8px;font-size:12px}
#iosServiceLinks a{color:#a8c9e8;padding:10px;text-decoration:underline}
/* 하단 배너(50pt)가 마지막 줄과 지원·개인정보 링크를 가리지 않게 스크롤 여백을 둔다. */
#start,#over{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 76px) !important}
</style>`);
html=html.replace('</body>',`<script>
const iosLinks=document.createElement('nav');iosLinks.id='iosServiceLinks';iosLinks.setAttribute('aria-label','서비스 안내');
iosLinks.innerHTML='<a href="https://seungiljang.github.io/privacy/hanbal-support.html" target="_blank" rel="noopener noreferrer">지원</a><a href="https://seungiljang.github.io/privacy/hanbal-ios.html" target="_blank" rel="noopener noreferrer">개인정보처리방침</a>';
document.getElementById('start').append(iosLinks);
document.addEventListener('visibilitychange',()=>{lastTs=performance.now();});
</script></body>`);
if(/firebase|gstatic\.com|window\.LB|SPR_CDN|fetch\(|DEV_PASS/.test(html))throw Error('Unexpected remote SDK/code or debug gate in release');
if(/3081347454|6637217576|5835788710/.test(html))throw Error('Android ad unit left in iOS bundle');
for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
const out=path.join(root,'ios-web/www');fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'index.html'),html);
fs.cpSync(path.join(root,'www/assets'),path.join(out,'assets'),{recursive:true});
fs.copyFileSync(path.join(root,'assets/icon-only.png'),path.join(out,'icon.png'));
for(const f of ['NotoSansKR.ttf','OFL.txt'])fs.copyFileSync(path.join(root,'ios-web/assets',f),path.join(out,f));
console.log(JSON.stringify({upstreamSha256:sha,outputBytes:Buffer.byteLength(html),advertising:true,testAds,publicLeaderboard:false,assetPngs:fs.readdirSync(path.join(out,'assets/hanbal')).length}));
