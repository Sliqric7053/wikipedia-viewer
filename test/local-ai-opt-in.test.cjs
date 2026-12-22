const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname,'../app-ai.js'),'utf8');

function fakePage(native) {
  function element() { return {
    children:[],events:{},value:'',textContent:'',disabled:false,hidden:false,
    addEventListener(event,handler){this.events[event]=handler;},
    replaceChildren(){this.children=[];},append(child){this.children.push(child);},focus(){}
  }; }
  const ids = Object.fromEntries(['input','ai-run','ai-cancel','ai-retry','ai-status','ai-results'].map(id=>[id,element()]));
  ids['ai-run'].textContent='Suggest searches';
  let checks=0,runs=0;
  vm.runInNewContext(source,{
    AbortController,document:{
      documentElement:{dataset:{app:'wiki'}},
      getElementById:id=>ids[id],
      createElement:element
    },
    window:{LanguageModel:native?{availability(){},create(){}}:undefined,
      LocalAI:{availability:async()=>{checks++;return 'downloadable';},run:async()=>{runs++;return 'Berlin';}}}
  });
  return {ids,count:()=>[checks,runs]};
}

test('page load and manual input make no native calls; explicit readiness and run are separate',async()=>{
  const {ids,count}=fakePage(true);
  assert.deepEqual(count(),[0,0]);
  assert.match(ids['ai-status'].textContent,/may let Chrome prepare or download/);
  const check=ids['ai-retry'],run=ids['ai-run'];
  ids.input.value='Berlin';ids.input.events.input();
  assert.equal(check.textContent,'Check local AI');
  assert.equal(run.disabled,true);
  assert.deepEqual(count(),[0,0]);
  await check.events.click();
  assert.deepEqual(count(),[1,0]);
  assert.equal(run.textContent,'Download & run');
  await run.events.click();
  assert.deepEqual(count(),[1,1]);
  assert.equal(ids['ai-results'].children[0].textContent,'Berlin');
});

test('unsupported does not expose a readiness action or call the model',async()=>{
  const {ids,count}=fakePage(false);
  ids.input.value='Berlin';ids.input.events.input();
  assert.equal(ids['ai-retry'].hidden,true);
  assert.equal(ids['ai-run'].disabled,true);
  assert.deepEqual(count(),[0,0]);
});
