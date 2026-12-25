
(() => {
  const examples = [
    {pool:'ABCD', given:'A', data:[['A','左孩子 B，右孩子 C'],['B','右孩子 D']], target:{1:'A',2:'B',3:'C',5:'D'}},
    {pool:'RCGFAIDEBH',data:[['层序','RCGFAIDEBH']],target:{1:'R',2:'C',3:'G',4:'F',5:'A',6:'I',7:'D',8:'E',9:'B',10:'H'}},
    {pool:'ABFHIEDJC',data:[['前序','ABFHIEDJC'],['中序','FBHIADJEC']],target:{1:'A',2:'B',3:'E',4:'F',5:'H',6:'D',7:'C',11:'I',13:'J'}},
    {pool:'ABCDE',data:[['后序','DEBCA'],['中序','DBEAC']],target:{1:'A',2:'B',3:'C',4:'D',5:'E'}},
    {pool:'',data:[['权值','2 4 7 12 18 30 45 71']]},
    {pool:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',data:[['自由练习','字母或数字 · 最多 10 个结点']]}
  ];
  const weights = [2,4,7,12,18,30,45,71];
  const host = document.getElementById('ds-tree-lab');
  function mountTreeLab(el, preset, previous, onChange) {
    const get = key => el.querySelector('[data-part="'+key+'"]');
    const picker = get('exercise'), grid = get('picture'), pieces = get('pieces'), judge = get('judge');
    const undo = get('undo'), source = get('source'), current = get('current'), feedback = get('feedback'), more = get('more');
    const make = (tag,cls,text) => {
      const out=document.createElement(tag);
      if(cls)out.className=cls;
      if(text!=null)out.textContent=text;
      return out;
    };
    const button=(text,desc,fn,cls='btn')=>{
      const b=make('button',cls,text);
      b.type='button';b.setAttribute('aria-label',desc);b.onclick=fn;
      return b;
    };
    const seq=(a,b,plain=false)=>{
      const group=make('span');
      group.append(make('span','text-small',a+'　'),make('span',plain?'dt-stem':'dt-seq',b));
      return group;
    };
    const initial = () => weights.map(w=>({v:w}));
    function combine(arr,pair) {
      const a=arr.find(z=>z.v===pair[0]), b=arr.find(z=>z.v===pair[1]);
      if(!a || !b || a===b || Math.min(a.v,b.v)!==arr[0].v || Math.max(a.v,b.v)!==arr[1].v)return null;
      const parent={v:a.v+b.v,l:a,r:b};
      arr.splice(arr.indexOf(a),1);arr.splice(arr.indexOf(b),1);
      arr.push(parent);arr.sort((x,y)=>x.v-y.v);
      return parent;
    }
    let mode, stores, selectedWeights=[], layout, width=0;
    const validMode = n=>Number.isInteger(n)&&n>=0&&n<examples.length;
    const step=()=>stores[mode], spec=()=>examples[mode];
    function restore(raw, forced) {
      mode=validMode(forced)?forced:validMode(raw?.mode)?raw.mode:0;
      stores=examples.map((ex,k)=>{
        const old=raw?.stores?.[k], moves=[], map={}, forest=initial();
        if(ex.given)map[1]=ex.given;
        if(Array.isArray(old?.moves))for(const rec of old.moves.slice(0,10)){
          if(!Array.isArray(rec)||rec.length!==2)break;
          const [i,v]=rec;
          if(k===4){if(!combine(forest,rec))break}
          else{
            if(!Number.isSafeInteger(i)||i<1||map[i]||(i!==1&&!map[Math.floor(i/2)])||typeof v!=='string'||v.length!==1||!ex.pool.includes(v)||Object.values(map).includes(v))break;
            map[i]=v;
          }
          moves.push([i,v]);
        }
        const focus=Number.isInteger(old?.focus)&&map[old.focus]?old.focus:1;
        const pick=typeof old?.pick==='string'&&old.pick.length===1&&ex.pool.includes(old.pick)?old.pick:'';
        return {moves,focus,pick,checked:!!old?.checked};
      });
      selectedWeights=[];
    }
    const positions=()=>Object.fromEntries(spec().given?[[1,spec().given],...step().moves]:step().moves);
    const keys=o=>Object.keys(o).map(Number);
    const unused=o=>[...spec().pool].filter(c=>!Object.values(o).includes(c));
    const maxNodes=()=>mode===5?10:spec().pool.length;
    const branch=i=>i%2?'右':'左';
    const where=(i,map)=>i===1?'根结点':map[Math.floor(i/2)]+' 的'+branch(i)+'孩子';
    function snapshot() {return {version:1,mode,stores:stores.map(o=>({...o,moves:o.moves.map(z=>z.slice())}))}}
    function save() {onChange(snapshot())}
    function hint(message='',bad=false) {
      feedback.textContent=message;
      feedback.dataset.issue=String(bad);
    }
    function drawInfo(rows,title){
      const box=make('details'), items=make('div','dt-bits');
      box.append(make('summary','',title),items);
      for(const row of rows)items.append(seq(...row));
      more.replaceChildren(box);
    }
    function verify(map) {
      let problem='';
      if(mode!==5) {
        const target=spec().target;
        for(const i of keys(map))if(map[i]!==target[i]) {
          problem=where(i,map)+'填了 '+map[i]+'。';
          if(mode===1)problem+='请核对层序第 '+i+' 位。';
          else if(mode===2||mode===3)problem+=i===1?(mode===2?'前序的第一个是根。':'后序的最后一个是根。'):'在中序里再看它与父结点的先后。';
          else problem+='再看一下左右方向。';
          break;
        }
        if(problem){hint(problem,true);return}
        const left=maxNodes()-keys(map).length;
        if(left){hint('已放的结点都正确，还差 '+left+' 个。');return}
      }
      if(!map[1]){hint('请先放一个根结点。',true);return}
      const pre=[],mid=[],post=[],leaves=[];
      function dfs(i){
        if(!map[i])return;
        if(!map[2*i]&&!map[2*i+1])leaves.push(map[i]);
        pre.push(map[i]);dfs(2*i);mid.push(map[i]);dfs(2*i+1);post.push(map[i]);
      }
      dfs(1);
      hint((mode===5?'':'✓ 结构正确。')+keys(map).length+' 个结点，'+(Math.floor(Math.log2(Math.max(...keys(map))))+1)+' 层。');
      drawInfo([['叶子',leaves.join('、')],['前序',pre.join('')],['中序',mid.join('')],['后序',post.join('')],['层序',Object.values(map).join('')]],'核对叶子与遍历顺序');
    }
    // Bring two subtrees as close together as their contours allow.
    function tidy(tree) {
      const a=tree.l&&tidy(tree.l), b=tree.r&&tidy(tree.r);
      let gap=.59;
      if(a&&b)for(let d=0;d<Math.min(a.hi.length,b.lo.length);d++)gap=Math.max(gap,(a.hi[d]-b.lo[d]+1)/2);
      const nodes=[{tree,x:0,level:0}],lo=[0],hi=[0];
      for(const [child,sign] of [[a,-1],[b,1]])if(child){
        for(const n of child.nodes){
          const level=n.level+1,x=n.x+sign*gap;
          lo[level]=Math.min(lo[level]??Infinity,x);
          hi[level]=Math.max(hi[level]??-Infinity,x);
          nodes.push({tree:n.tree,x,level});
        }
      }
      return {nodes,lo,hi};
    }
    function plot(tree, huffman=false) {
      const w=grid.clientWidth;
      width=w;
      if(w<1)return;
      const {nodes,lo,hi}=tidy(tree);
      const min=Math.min(...lo),max=Math.max(...hi);
      const row=huffman?62:82;
      const delta=Math.min(huffman?126:173,(w-64)/Math.max(max-min,1));
      const top=huffman?29:37, h=(lo.length-1)*row+2*top;
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('width','100%');svg.setAttribute('height',h);
      svg.setAttribute('aria-hidden','true');
      const paint=(name,attrs,txt)=>{
        const item=document.createElementNS(svg.namespaceURI,name);
        for(const [key,v] of Object.entries(attrs))item.setAttribute(key,v);
        if(txt!==undefined)item.textContent=txt;
        svg.append(item);
      };
      const byNode=new Map();
      for(const n of nodes){
        n.cx=w/2+(n.x-(max+min)/2)*delta;n.cy=top+n.level*row;
        byNode.set(n.tree,n);
      }
      const active=document.activeElement, last=grid.contains(active)?active.dataset.at:null;
      grid.replaceChildren(svg);
      const ink='var(--foreground)',bg='var(--background)';
      for(const n of nodes)for(const [child,sign] of [[n.tree.l,-1],[n.tree.r,1]]){
        if(!child)continue;
        const q=byNode.get(child);
        const color=sign===-1?'var(--viz-series-1)':'var(--viz-series-2)';
        paint('line',{x1:n.cx,y1:n.cy,x2:q.cx,y2:q.cy,stroke:color,'stroke-width':child.slot?1.6:2,'stroke-dasharray':child.slot?'4 5':'none','stroke-linecap':'round'});
        if(huffman){
          const x=(n.cx+q.cx)/2+sign*10,y=(n.cy+q.cy)/2;
          paint('circle',{cx:x,cy:y,r:8,fill:bg});
          paint('text',{x,y:y+4,fill:ink,'font-size':12,'text-anchor':'middle'},sign===-1?'0':'1');
        }
      }
      for(const n of nodes){
        const {v,i,slot}=n.tree;
        if(huffman){
          const color=n.tree.l?'var(--viz-series-1)':'var(--viz-series-2)';
          paint('circle',{cx:n.cx,cy:n.cy,r:19,stroke:color,'stroke-width':1.6,fill:'color-mix(in srgb,'+color+' 13%,'+bg+')'});
          paint('text',{x:n.cx,y:n.cy+5,'text-anchor':'middle',fill:ink,'font-size':14},v);
        } else {
          const spot=make('div','dt-at');
          spot.style.left=n.cx+'px';spot.style.top=n.cy+'px';
          const b=button(v,n.tree.label,n.tree.press,slot?'btn':i===step().focus?'btn btn-primary':'btn');
          b.dataset.at=i;
          if(!slot)b.setAttribute('aria-pressed',String(i===step().focus));
          spot.append(b);grid.append(spot);
          if(last===String(i))b.focus({preventScroll:true});
        }
      }
    }
    function place(i) {
      const s=step(), map=positions(), token=s.pick;
      if(!token||map[i]||keys(map).length>=maxNodes()||!unused(map).includes(token))return;
      s.moves.push([i,token]);map[i]=token;
      s.focus=i===1?1:Math.floor(i/2);
      if(map[s.focus*2]&&map[s.focus*2+1])s.focus=keys(map).find(k=>!map[k*2]||!map[k*2+1])||1;
      s.pick='';s.checked=false;
      render();save();
      grid.querySelector('[data-at="'+s.focus+'"]')?.focus({preventScroll:true});
    }
    function regular() {
      const s=step(), map=positions(), avail=unused(map), filled=keys(map).length, cap=maxNodes();
      const complete=filled===cap;
      if(!avail.includes(s.pick))s.pick=avail[0]||'';
      if(!map[s.focus])s.focus=1;
      pieces.setAttribute('aria-label','待放结点');
      if(!complete){
        pieces.append(make('span','text-small','待放'));
        if(mode===5) {
          const wrap=make('div','dt-char'), input=make('input','form-control');
          input.setAttribute('aria-label','结点名，一个字母或数字');input.maxLength=1;input.value=s.pick;
          input.onfocus=()=>input.select();
          input.oninput=()=>{
            const t=input.value.normalize('NFKC').toUpperCase();
            if(!avail.includes(t)){hint('请输入一个未使用的字母或数字。',true);return}
            s.pick=t;input.value=t;
            render();save();
          };
          input.onblur=()=>{input.value=s.pick};
          wrap.append(input);pieces.append(wrap);
        }else for(const v of avail){
          const b=button(v,'选取 '+v,()=>{s.pick=v;render();save();pieces.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})});
          b.setAttribute('aria-pressed',String(v===s.pick));pieces.append(b);
        }
      }else pieces.append(make('span','text-small','已放好全部 '+cap+' 个结点'));
      if(!filled){
        const start=make('div','dt-root');
        start.append(button('将 '+s.pick+' 放在根部','将 '+s.pick+' 放在根部',()=>place(1)));
        grid.replaceChildren(start);layout=null;
      }else {
        const makeTree=i=>{
          if(!map[i]){
            if(complete||Math.floor(i/2)!==s.focus)return;
            return {i,v:branch(i),slot:true,label:'把 '+s.pick+' 放在 '+map[s.focus]+' 的'+branch(i)+'边',press:()=>place(i)};
          }
          const node={i,v:map[i],label:'选中 '+map[i]+'，'+where(i,map),press:()=>{s.focus=i;render();save()}};
          node.l=makeTree(i*2);node.r=makeTree(i*2+1);return node;
        };
        const tree=makeTree(1);layout=()=>plot(tree);layout();
      }
      current.textContent=!filled?'根结点待放':complete?'结点 '+filled+' / '+cap:map[2*s.focus]&&map[2*s.focus+1]?map[s.focus]+' 已有两个孩子，点选其他结点':'父结点 '+map[s.focus]+'　·　待放 '+s.pick;
      judge.textContent=mode===5?'查看遍历':'检查答案';judge.disabled=!filled;
      judge.onclick=()=>{s.checked=true;verify(map);save()};
      if(s.checked)verify(map);
    }
    function huff(){
      const arr=initial(), s=step();
      let last=null, wpl=0;
      for(const pair of s.moves){last=combine(arr,pair);wpl+=last.v}
      const done=arr.length===1;
      pieces.setAttribute('aria-label','从小到大排列的候选权值');
      if(!done){
        pieces.append(make('span','text-small','候选'));
        for(const {v} of arr){
          const idx=selectedWeights.indexOf(v);
          const b=button((idx===0?'左 ':idx===1?'右 ':'')+v,'选择权值 '+v,()=>{
            if(idx!==-1)selectedWeights.splice(idx,1);
            else if(selectedWeights.length===2)selectedWeights[1]=v;
            else selectedWeights.push(v);
            render();pieces.querySelector('[aria-label="选择权值 '+v+'"]')?.focus({preventScroll:true});
          });
          b.setAttribute('aria-pressed',String(idx!==-1));pieces.append(b);
        }
      }else pieces.append(make('span','dt-stem','✓ 7 次合并完成'));
      if(last){
        layout=()=>plot(last,true);layout();
        const desc=[];
        function read(z,code){if(!z.l){desc.push([String(z.v),code]);return}read(z.l,code+'0');read(z.r,code+'1')}
        read(last,'');
        grid.setAttribute('aria-label','新子树，根权 '+last.v+'。叶子和路径 '+desc.map(row=>row.join(' 为 ')).join('，'));
        if(done){
          hint('WPL = '+wpl+'　·　平均码长 '+wpl+' / '+last.v+' ≈ '+(wpl/last.v).toFixed(2)+' 位');
          drawInfo(desc.sort((a,b)=>+a[0]-b[0]),'核对叶子编码');
        }else hint('刚合并　'+last.l.v+' + '+last.r.v+' = '+last.v);
      }else{
        const start=make('div','dt-root');
        start.append(make('span','text-small','选两个最小权值　·　先左后右'));
        grid.replaceChildren(start);layout=null;
      }
      current.textContent='合并 '+s.moves.length+' / 7　·　'+(done?'根权 '+last.v:'左 '+(selectedWeights[0]??'—')+'　右 '+(selectedWeights[1]??'—'));
      judge.disabled=!done&&selectedWeights.length!==2;judge.textContent=done?'查看编码':'合并两棵树';
      judge.onclick=()=>{
        if(done){const list=more.querySelector('details');list.open=!list.open;return}
        if(!combine(arr,selectedWeights)){hint('还存在更小的候选权值，请重新选最小的两个。',true);return}
        s.moves.push(selectedWeights.slice());selectedWeights=[];render();save();
      };
    }
    function render(){
      picker.selectedIndex=mode;source.replaceChildren();pieces.replaceChildren();more.replaceChildren();hint();
      grid.setAttribute('aria-label','我的树');
      for(const [a,b] of spec().data)source.append(seq(a,b,mode===0||mode===5));
      undo.disabled=!step().moves.length;
      if(mode===4)huff();else regular();
    }
    undo.onclick=()=>{
      const s=step(), last=s.moves.pop();
      if(!last)return;
      if(mode!==4){s.pick=last[1];s.focus=Math.max(1,Math.floor(last[0]/2))}
      selectedWeights=[];s.checked=false;render();save();
    };
    picker.onchange=()=>{mode=picker.selectedIndex;selectedWeights=[];render();save()};
    restore(previous,preset);render();
    const observer=new ResizeObserver(()=>{if(layout&&width!==grid.clientWidth)layout()});
    observer.observe(grid);
    return ()=>observer.disconnect();
  }
  window.mountTreeLab=mountTreeLab;

})();
