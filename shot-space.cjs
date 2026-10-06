const puppeteer=require('C:/Users/jaeyong/.openclaw/workspace/urgent-toilet-game/node_modules/puppeteer-core');
const EDGE='C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const OUT='C:/Users/jaeyong/.openclaw/workspace/shape-survivor';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const browser=await puppeteer.launch({executablePath:EDGE,headless:'new',args:['--no-sandbox','--disable-gpu']});
  const page=await browser.newPage();await page.setViewport({width:540,height:960,deviceScaleFactor:1});
  page.on('console',m=>{if(m.type()==='error')console.log('ERR:',m.text())});
  await page.goto('http://localhost:8080/',{waitUntil:'networkidle0'});await sleep(1500);
  await page.screenshot({path:OUT+'/space-title.png'});console.log('title done');
  await page.evaluate(()=>{try{localStorage.setItem('ss_tut','1')}catch(e){} try{startGame()}catch(e){}});
  await sleep(6000);
  await page.screenshot({path:OUT+'/space-play.png'});console.log('play done');
  await browser.close();console.log('DONE');
})().catch(e=>{console.error(e);process.exit(1)});
