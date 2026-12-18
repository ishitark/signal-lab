const el = id => document.getElementById(id);
const msg = el('msg'), cut = el('cut');
const examples = {
  'Prize offer': 'Congratulations! You have won a free prize. Call 08001234567 now to claim your cash reward!',
  'Dinner plans': 'Hey, are we still meeting for dinner tonight? I can pick you up at seven.',
  'Delivery alert': 'Your delivery is waiting. Reply now to confirm your address.',
};
let model;
function button(parent, text, action) {
  const b = document.createElement('button');
  b.textContent = text;
  b.onclick = action;
  parent.append(b);
}
const key = word => /^\d/.test(word) ? '0' : word.toLowerCase();
function render() {
  if (!model) return;
  const threshold = +cut.value / 100;
  el('threshold').textContent = cut.value + '%';
  el('mark').style.left = cut.value + '%';
  const words = new Set((msg.value.toLowerCase().match(/[a-z]+|[0-9]+/g) || []).map(key));
  const effects = [...words].filter(w => Object.hasOwn(model.weights,w))
    .map(w => [w,model.weights[w]]).sort((a,b) => Math.abs(b[1])-Math.abs(a[1]));
  const logit = effects.reduce((v, pair) => v + pair[1], model.bias);
  const score = 1 / (1 + Math.exp(-logit));
  el('score').textContent = effects.length ? (100*score).toFixed(1)+'%' : '—';
  el('decision').textContent = !effects.length ? 'No known words' : score >= threshold ? 'Likely spam' : 'Likely genuine';
  el('bar').style.width = (effects.length ? 100*score : 0)+'%';
  el('tokens').replaceChildren();
  for (const [word,value] of effects.slice(0,6)) {
    button(el('tokens'), (word==='0'?'numbers':word)+' '+(value>0?'+':'')+value.toFixed(2), () => {
      msg.value = msg.value.replace(/[a-z]+|[0-9]+/gi, w => key(w)===word?'':w).replace(/ +/g,' ').trim();
      render();
    });
  }
  let tp=0, fp=0, fn=0;
  for (const [p,label] of model.cases) {
    if (p>=threshold) label ? tp++ : fp++;
    else if (label) fn++;
  }
  const pct = (n,d) => d ? (100*n/d).toFixed(1)+'%' : '—';
  el('summary').textContent = 'At this cutoff, the model catches '+tp+' of '+(tp+fn)+' spam messages in '+model.cases.length.toLocaleString('en-US')+' held-out examples.';
  el('metrics').replaceChildren();
  for (const [label,value] of [['Precision',pct(tp,tp+fp)],['Recall',pct(tp,tp+fn)],['False alarms',fp],['Missed spam',fn]]) {
    const box=document.createElement('div'), b=document.createElement('b');
    b.textContent=value;
    box.append(label,b);
    el('metrics').append(box);
  }
}
for (const [name,text] of Object.entries(examples)) button(el('examples'),name,()=>{msg.value=text;render()});
msg.value=examples['Prize offer'];
msg.oninput=cut.oninput=render;
el('clear').onclick=()=>{msg.value='';render();msg.focus()};
fetch('model.json').then(r=>r.json()).then(data=>{
  model=data;
  el('status').textContent='● Running locally';
  render();
}).catch(()=>{el('status').textContent='Model unavailable. Reload to retry.'});
