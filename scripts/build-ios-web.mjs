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
range('// 광고(AdMob 리워드)','// ---- 타이틀 UI ----',`// No advertising SDK, simulated ad, remote score upload or OTA loader.
let interCount=0;
async function playAd(onReward){if(adPlaying)return;adPlaying=true;try{lastTs=performance.now();if(onReward)onReward();}finally{adPlaying=false;}}
async function showBanner(){}
async function hideBanner(){}
async function showInterstitial(){}
`);
range('<div id="dev">','<script>\nconst cv','');
range('// ---- 개발자 모드 ----','// ---- input ----',"const devGod=false,devAuto=false,devSlowF=1,devForce='';\n");
for(const line of [
 "document.getElementById('title').onclick=devTryOpen;",
 "document.getElementById('devClose').onclick=closeDev;",
 "document.getElementById('devGo').onclick=devSubmit;",
 "document.getElementById('devCancel').onclick=closeDev;",
 "document.getElementById('devPass').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); devSubmit(); } });"
]){if(!html.includes(line))throw Error('Missing expected debug handler');html=html.replace(line,'');}
html=html.replace("const VER='v1.3 · 슬롯·게이트 구조물 · 내부 도구';","const VER='v1.0';");
html=html.replace('id="title" style="pointer-events:auto;cursor:pointer"','id="title"');
html=html.replaceAll('🎬 광고 보고 부활','부활하기').replaceAll('🎬 광고 보고 점수 2배','점수 2배 받기').replace('🏆 리더보드 <span','🏆 개인 기록 <span');
html=html.replace("const SPR_CDN='https://seungiljang.github.io/games/assets/hanbal/';",'');
html=html.replace("if(stage++===0) img.src=SPR_CDN+name+'.png?v='+SPR_VER; else delete SPR[name];",'delete SPR[name];');
html=html.replace("if(stage++===0) img.src=SPR_CDN+name+'.png?v='+SPR_VER; else SPR_MISS[name]=1;",'SPR_MISS[name]=1;');
html=html.replaceAll('system-ui','HanbalSans,system-ui');
// Simulator/device emoji fonts are not consistently available. Keep the existing
// semantic labels and use bundled-font geometric HUD symbols instead of tofu.
for(const [emoji,symbol] of Object.entries({'🪙':'◆','🏆':'★','🎯':'◎','🔒':'◇','❓':'?','✏️':'','❤️':'●','🛡️':'◇','🛡':'◇','🔥':'▲','🎁':'◆','🔫':'','💣':'●','🥇':'1','🥈':'2','🥉':'3','🎬':'▶','✨':'★','⚡':'▲','⚠️':'!','⚠':'!'}))html=html.replaceAll(emoji,symbol);
html=html.replace('</style>',`\n@font-face{font-family:HanbalSans;src:url('NotoSansKR.ttf') format('truetype');font-weight:100 900;font-display:block}
button,input,select,textarea{font-family:HanbalSans,'Apple Color Emoji',-apple-system,system-ui,sans-serif}
html,body{font-family:HanbalSans,'Apple Color Emoji',-apple-system,system-ui,sans-serif}
#iosServiceLinks{display:flex;justify-content:center;gap:16px;flex-wrap:wrap;pointer-events:auto;margin:18px 0 8px;font-size:12px}
#iosServiceLinks a{color:#a8c9e8;padding:10px;text-decoration:underline}
</style>`);
html=html.replace('</body>',`<script>
const iosLinks=document.createElement('nav');iosLinks.id='iosServiceLinks';iosLinks.setAttribute('aria-label','서비스 안내');
iosLinks.innerHTML='<a href="https://seungiljang.github.io/privacy/hanbal-support.html" target="_blank" rel="noopener noreferrer">지원</a><a href="https://seungiljang.github.io/privacy/hanbal-ios.html" target="_blank" rel="noopener noreferrer">개인정보처리방침</a>';
document.getElementById('start').append(iosLinks);
document.addEventListener('visibilitychange',()=>{lastTs=performance.now();});
</script></body>`);
if(/firebase|gstatic\.com|window\.LB|Plugins\.AdMob|SPR_CDN|fetch\(|DEV_PASS/.test(html))throw Error('Unexpected remote SDK/code or debug gate in release');
for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
const out=path.join(root,'ios-web/www');fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'index.html'),html);
fs.cpSync(path.join(root,'www/assets'),path.join(out,'assets'),{recursive:true});
fs.copyFileSync(path.join(root,'assets/icon-only.png'),path.join(out,'icon.png'));
for(const f of ['NotoSansKR.ttf','OFL.txt'])fs.copyFileSync(path.join(root,'ios-web/assets',f),path.join(out,f));
console.log(JSON.stringify({upstreamSha256:sha,outputBytes:Buffer.byteLength(html),advertising:false,publicLeaderboard:false,assetPngs:fs.readdirSync(path.join(out,'assets/hanbal')).length}));
