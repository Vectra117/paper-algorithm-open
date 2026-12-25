/* 练习台：第三、四天。所有下标在界面上从 1 开始，仅散列地址从 0 开始。 */
(() => {
  'use strict';
  const demos = window.DEMOS = window.DEMOS || [];
  const offer = (day, name, desc, initial, run) => demos.push({day, name, desc, initial, run});
  const basic = '36 20 17 13 28 14 23 15';
  const short = '5 3 4 1';
  const sep = '用空格或逗号隔开 2～12 个整数。';
  const fail = msg => { throw new Error(msg); };
  function parts(text, min, max, format) {
    const chunks = String(text).normalize('NFKC').split(/[|;\n]/).map(x => x.trim());
    if (chunks.length < min || chunks.length > max || chunks.some(x => !x)) fail('请按这个格式输入：' + format);
    return chunks;
  }
  function nums(text, min=2, max=12, floor=-999, ceil=999) {
    const s = String(text).normalize('NFKC').trim();
    const a = s ? s.split(/[\s,、]+/) : [];
    if (a.length < min || a.length > max) fail(min===max ? '这里需要 '+min+' 个整数。' : '请填 '+min+'～'+max+' 个整数，用空格或逗号隔开。');
    if (a.some(x => !/^[+-]?\d+$/.test(x) || Number(x)<floor || Number(x)>ceil)) fail('请使用 '+floor+' 到 '+ceil+' 之间的整数。');
    return a.map(Number);
  }
  const number = (s, lo=-999, hi=999) => nums(s,1,1,lo,hi)[0];
  const unique = a => { if(new Set(a).size!==a.length) fail('这个演示使用互不相同的关键字，请去掉重复数。'); };
  const group = (label,items,hot=[]) => ({label,items:[...items],hot:[...hot]});
  const push = (steps,title,detail,groups,tree) => steps.push({title,detail,groups,...(tree?{tree}:{})});
  const range = (length,from=0) => Array.from({length},(_,i)=>i+from);
  const swap = (a,i,j) => { [a[i],a[j]]=[a[j],a[i]]; };
  const fmt = a => a.join('、');
  function sortFrames(a,rule) {
    const steps=[];
    push(steps,'拿到原序列',rule,[group('原序列',a)]);
    return steps;
  }
  function finish(steps,a,detail){
    push(steps,'升序完成',detail,[group('最终序列',a)]);
    return steps;
  }
  function heapTree(a,n) {
    return a.slice(0,n).map((v,i)=>({
      id:'h'+i,label:String(v),
      ...(2*i+1<n ? {left:'h'+(2*i+1)} : {}),
      ...(2*i+2<n ? {right:'h'+(2*i+2)} : {})
    }));
  }
  offer(3,'快速排序','课堂中间枢轴法。偶数个数时取靠左的中间项，先放到段尾。'+sep,'72 6 57 88 60 42 83 73 48 85',text=>{
    const a=nums(text), steps=sortFrames(a,'枢轴是这轮选出的参照数。目标是左边都不大于它、右边都不小于它。只问第一趟时，做到第一次“枢轴归位”就停。');
    const tasks=[[0,a.length-1,1]];
    while (tasks.length) {
      const [lo,hi,depth]=tasks.shift();
      const m=Math.floor((lo+hi)/2), v=a[m], area='第 '+(lo+1)+'～'+(hi+1)+' 位';
      const before=a.slice(lo,hi+1);
      swap(a,m,hi);
      push(steps,'第 '+depth+' 层 · 把 '+v+' 暂放段尾','只看'+area+'。第 '+(m+1)+' 位的 '+v+' 是中间项。把它和本段末项交换，扫描时先留着它。',[group('换好后',a,[m,hi]),group('本段原样',before,[m-lo])]);
      let i=lo,j=hi-1;
      while(true) {
        while(i<hi && a[i]<v) ++i;
        while(j>=lo && a[j]>v) --j;
        if(i>=j) break;
        const x=a[i],y=a[j]; swap(a,i,j);
        push(steps,'左右交换 '+x+' 和 '+y,'从左找到 '+x+' ≥ '+v+'，从右找到 '+y+' ≤ '+v+'。交换后两边各往里走一格，即使两数相等也要移动。',[group('交换后',a,[i,j]),group('当前枢轴',[v])]);
        ++i; --j;
      }
      swap(a,i,hi);
      const g=[group('划分后',a,[i])];
      if(i>lo)g.push(group('左段',a.slice(lo,i)));
      if(i<hi)g.push(group('右段',a.slice(i+1,hi+1)));
      push(steps,'枢轴归位 · '+v+' 在第 '+(i+1)+' 位', (i===hi?'其余数都更小，枢轴留在段尾。':'指针相遇或交错，让段尾的枢轴和第 '+(i+1)+' 位交换。')+'核对两边大小，只继续排长度至少为 2 的子段。',g);
      if(i-lo>1) tasks.push([lo,i-1,depth+1]);
      if(hi-i>1) tasks.push([i+1,hi,depth+1]);
    }
    return finish(steps,a,'枢轴每次都固定下来。各层分得均匀时约 O(n log n)，每次都只少一个数时为 O(n²)。快排不稳定。');
  });
  function sift(a,i,n,visit){
    while(2*i+1<n) {
      let j=2*i+1;
      if(j+1<n && a[j+1]>a[j]) ++j;
      if(a[i]>=a[j]) break;
      const x=a[i],y=a[j]; swap(a,i,j);
      visit(i,j,x,y); i=j;
    }
  }
  offer(3,'堆排序','升序先建大顶堆。按层序输入，父亲编号 i，孩子编号 2i、2i+1。'+sep,basic,text=>{
    const a=nums(text), steps=[], n=a.length;
    function record(title,detail,len,hot=[]){
      const groups=[group('整列',a,hot)];
      if(len<n) groups.push(group('右侧已排好',a.slice(len)));
      push(steps,title,detail,groups,heapTree(a,len));
    }
    record('按层次摆成完全二叉树','先让每层从左到右排满。最后一个有孩子的结点在第 '+Math.floor(n/2)+' 位，从它开始逐个往前调整。',n);
    for(let i=Math.floor(n/2)-1;i>=0;--i){
      const moves=[];const hot=[i];
      sift(a,i,n,(_p,j,x,y)=>{moves.push(x+' 与 '+y+' 交换');hot.push(j);});
      record('建堆 · 从第 '+(i+1)+' 位下筛',moves.length?'每次先选较大的孩子。'+moves.join('，再让')+'，直到不再小于孩子或走到叶子。':'父亲 '+a[i]+' 已经不小于所有孩子，保持原样。',n,hot);
    }
    record('初堆完成','逐个检查每位父亲都不小于它的孩子。最大值 '+a[0]+' 在根上。若题目只要求建堆，答案到这里。',n,[0]);
    for(let end=n-1;end>=1;--end){
      const pass=n-end,top=a[0];swap(a,0,end);
      record('第 '+pass+' 趟 · 把 '+top+' 送到右边','根和堆内最后一项交换。右边已有 '+pass+' 项不再参与，树里只画剩下的 '+end+' 个数。',end,[0,end]);
      const moves=[];
      sift(a,0,end,(i,j,x,y)=>{moves.push(x+' 换 '+y);});
      record('第 '+pass+' 趟 · 重新成堆',(moves.length?'只调整剩余的树，向下依次做 '+moves.join('、')+'。':'新根已经满足要求，不用再交换。')+'在卷上记下这一整行。',end,[0]);
    }
    return finish(steps,a,'原地建堆 O(n)，整次排序 O(n log n)，辅助空间 O(1)，不稳定。');
  });
  offer(3,'堆的插入与删除','输入大顶堆层序 | 插入值 | 插入后要删除的位置。从 1 编号，删最大值填 1。','36 28 23 15 20 14 17 13 | 30 | 2',text=>{
    const [seq,v,p]=parts(text,3,3,'大顶堆 | 插入值 | 删除位置');
    const a=nums(seq,1,11), x=number(v), pos=number(p,1,a.length+1)-1, steps=[];
    const parent=i=>Math.floor((i-1)/2);
    if(a.some((val,i)=>i>0 && val>a[parent(i)]))fail('输入还不是大顶堆。检查是否有孩子大于父亲，可以先用堆排序演示建堆。');
    const show=(title,detail,hot)=>push(steps,title,detail,[group('按层编号',range(a.length,1),hot),group('当前层序',a,hot)],heapTree(a,a.length));
    function up(i){
      while(i>0 && a[i]>a[parent(i)]){
        const j=parent(i), val=a[i], dad=a[j];swap(a,i,j);
        show('向上调整','新数 '+val+' 比父亲 '+dad+' 大，交换后继续向上检查。',[i,j]);i=j;
      }
    }
    show('先检查父子大小','父亲都不小于各自孩子。只需要比较上下两代，左右孩子之间没有大小要求。',[0]);
    a.push(x);show('把 '+x+' 放到最后','保持完全二叉树的形状。从新位置向上看，有没有比它小的父亲？',[a.length-1]);
    up(a.length-1);
    show('插入完成','轮到删除第 '+(pos+1)+' 位的 '+a[pos]+'。先找到堆的最后一个数。',[pos]);
    const old=a[pos],last=a.pop();
    if(pos<a.length){
      a[pos]=last;
      show('删除 '+old+'，末项 '+last+' 补位','若补位项比父亲大，就上浮。否则向下检查较大的孩子。',[pos]);
      if(pos>0 && a[pos]>a[parent(pos)])up(pos);
      else sift(a,pos,a.length,(i,j,x,y)=>show('向下调整',x+' 小于较大的孩子 '+y+'，交换两项，继续往下看。',[i,j]));
    }
    show('删除完成', (pos===a.length?'删的是末项，直接缩短堆即可。':'补位后所有父亲都不小于孩子。')+'堆顶现在是 '+a[0]+'。优先队列可以这样快速取出最高优先级的任务。',[0]);
    return steps;
  });
  offer(3,'希尔排序','输入原序列，可在竖线后写递减增量，最后一个须为 1。省略时从长度的一半逐次向下取整。',basic+' | 4 2 1',text=>{
    const [seq,gs]=parts(text,1,2,'原序列 | 4 2 1');
    const a=nums(seq),gaps=gs?nums(gs,1,a.length-1,1,a.length-1):[];
    if(!gs) for(let d=Math.floor(a.length/2);d;d=Math.floor(d/2)) gaps.push(d);
    if(gaps.at(-1)!==1 || gaps.some((v,i)=>i && v>=gaps[i-1]))fail('增量应依次减小，以 1 结尾，且小于序列长度。');
    const steps=sortFrames(a,'用增量 '+fmt(gaps)+'。增量就是一组中两个相邻位置的距离。组内排好后写回原来的格子。');
    gaps.forEach((d,r)=>{
      for(let b=0;b<d && b+d<a.length;b++){
        const idx=[];
        for(let i=b;i<a.length;i+=d)idx.push(i);
        const before=idx.map(i=>a[i]);
        for(let p=b+d;p<a.length;p+=d){
          const x=a[p];let j=p;
          while(j-d>=b && a[j-d]>x){a[j]=a[j-d];j-=d;}
          a[j]=x;
        }
        push(steps,'增量 '+d+' · 第 '+(b+1)+' 组','取第 '+fmt(idx.map(i=>i+1))+' 位，组内用直接插入法排好。只把这些位置换成新顺序。',[group('写回后',a,idx),group('组内原序',before),group('组内排好',idx.map(i=>a[i]))]);
      }
      push(steps,'第 '+(r+1)+' 趟结束','增量 '+d+' 的各组都排好了。一组只有一项时原样保留。把整列按原来的位置顺序写到答题纸上。',[group('整列',a)]);
    });
    return finish(steps,a,'最后增量为 1，所有数合在一组。希尔排序不稳定，时间代价依赖增量序列。');
  });
  offer(3,'二路归并','每次合并相邻的两个有序段，初始每段只含一个数。'+sep,basic,text=>{
    const a=nums(text), steps=sortFrames(a,'先两两排，再把每两个相邻的有序段合成更长的一段。不足一对的尾段直接保留。');
    for(let d=1,r=1;d<a.length;d*=2,++r){
      for(let lo=0;lo<a.length;lo+=2*d){
        const left=a.slice(lo,lo+d),right=a.slice(lo+d,lo+2*d);
        if(!right.length){push(steps,'末段单独留下','它没有右边的搭档，原样进入下一趟。',[group('保留尾段',a,range(left.length,lo))]);continue;}
        const out=[];let i=0,j=0;
        while(i<left.length && j<right.length)out.push(left[i]<=right[j]?left[i++]:right[j++]);
        out.push(...left.slice(i),...right.slice(j));a.splice(lo,out.length,...out);
        push(steps,'第 '+r+' 趟 · 合并第 '+(lo+1)+'～'+(lo+out.length)+' 位','先比 '+left[0]+' 和 '+right[0]+'，取 '+out[0]+'。之后仍只看两段各自还没取的首项，相等先取左边。一边用完，另一边剩余部分直接接上。',[group('原左段',left),group('原右段',right),group('依次取出',out),group('写回整列',a,range(out.length,lo))]);
      }
      const runs=[];for(let i=0;i<a.length;i+=2*d)runs.push('['+a.slice(i,i+2*d).join(' ')+']');
      push(steps,'第 '+r+' 趟结束','这趟得到 '+runs.length+' 段。答题时可写 '+runs.join(' ')+'。',[group('整列',a)]);
    }
    return finish(steps,a,'有序段的长度每趟翻倍。二路归并稳定，时间 O(n log n)，常用数组实现还要 O(n) 辅助空间。');
  });
  offer(3,'基数排序','按十进制从低位到高位分桶。输入 2～12 个 0～999 的整数。',basic,text=>{
    const a=nums(text,2,12,0,999),steps=sortFrames(a,'先按个位，再看十位、百位。每次都按上一轮的顺序进桶，位数不够时高位补 0。');
    const digits=String(Math.max(...a)).length;
    for(let k=0;k<digits;k++){
      const bins=range(10).map(()=>[]),name=['个位','十位','百位'][k];
      for(const x of a)bins[Math.floor(x/10**k)%10].push(x);
      const labels=bins.flatMap((b,i)=>b.length?[i+' 号桶 ['+b.join(' ')+']']:[]);
      push(steps,'按'+name+'分到桶里','先看 '+a[0]+'，它的'+name+'是 '+(Math.floor(a[0]/10**k)%10)+'。其余数依次处理，同桶按进入次序排队。',[group('分桶前',a),group('非空桶',labels)]);
      a.splice(0,a.length,...bins.flat());
      push(steps,'第 '+(k+1)+' 趟 · 收集'+name,'从 0 号桶到 9 号桶依次收集，桶内先进先出。这样已排好的较低位次序就不会被打乱。',[group('收集结果',a)]);
    }
    return finish(steps,a,'位数和桶数固定时，时间按 O(n) 记。每轮稳定收集，整个排序也稳定。');
  });
  offer(3,'直接插入排序','像整理手牌，把下一张插进左边已排好的部分。'+sep,short,text=>{
    const a=nums(text),steps=sortFrames(a,'第一个数自己就是有序段。从第二个数开始，每次只插入一个数。');
    for(let i=1;i<a.length;i++){
      const x=a[i],prev=a.slice();let j=i;
      while(j>0 && a[j-1]>x){a[j]=a[j-1];--j;}a[j]=x;
      push(steps,'第 '+i+' 趟 · 插入 '+x,(i===j?'左边没有比它大的数，原地保留。':'先把比它大的 '+(i-j)+' 个数依次右移，'+x+' 放到第 '+(j+1)+' 位。')+'前 '+(i+1)+' 个数已有序。',[group('插入前',prev,[i]),group('插入后',a,[j])]);
    }
    return finish(steps,a,'只越过严格比它大的数，所以稳定。接近有序时移动少，最好 O(n)，最坏 O(n²)。');
  });
  offer(3,'冒泡排序','从左往右，邻居两两比较，大数向右走。'+sep,short,text=>{
    const a=nums(text),steps=sortFrames(a,'先比头两个数，左大右小就交换。接着比第 2 和第 3 个数，一直比到未排段末尾。');
    for(let end=a.length-1;end>0;end--){
      const before=a.slice(),moves=[];
      for(let j=0;j<end;j++)if(a[j]>a[j+1]){moves.push(a[j]+' 与 '+a[j+1]);swap(a,j,j+1);}
      push(steps,'第 '+(a.length-end)+' 趟 · 比较 '+end+' 次',moves.length?'依次交换 '+moves.join('、')+'。本趟最大的 '+a[end]+' 走到第 '+(end+1)+' 位。':'整趟没有交换，说明全部有序，可以提前结束。',[group('本趟开始',before),group('本趟结束',a,moves.length?range(a.length-end,end):range(a.length))]);
      if(!moves.length)break;
    }
    return finish(steps,a,'相等不换，排序稳定。加了提前结束判断，最好 O(n)，最坏 O(n²)。');
  });
  offer(3,'简单选择排序','在未排段中挑最小值，放到未排段第一格。'+sep,short,text=>{
    const a=nums(text),steps=sortFrames(a,'每趟从头到尾看完未排段，只记住最小值的位置，最后至多交换一次。');
    for(let i=0;i<a.length-1;i++){
      const before=a.slice();let k=i;
      for(let j=i+1;j<a.length;j++) if(a[j]<a[k])k=j;
      swap(a,i,k);
      push(steps,'第 '+(i+1)+' 趟 · 选出 '+a[i],'第 '+(i+1)+' 位起，最小的是 '+a[i]+'。'+(i===k?'它本来就在本段开头，不交换。':'把它与本段开头的 '+before[i]+' 交换。')+'前 '+(i+1)+' 位已经固定。',[group('选择前',before,[k]),group('选择后',a,[i])]);
    }
    return finish(steps,a,'比较总次数为 n(n−1)/2，本次是 '+a.length*(a.length-1)/2+' 次。即使已经有序也要比较，时间 O(n²)，不稳定。');
  });
  offer(4,'折半查找','输入升序表 | 要找的数。表内放 1～15 个整数，位置从 1 开始。','3 8 12 19 27 35 46 | 27',text=>{
    const [seq,key]=parts(text,2,2,'升序表 | 查找值');
    const a=nums(seq,1,15),x=number(key),steps=[],path=[];
    if(a.some((x,i)=>i && x<a[i-1]))fail('请先把第一段数按从小到大排列。折半查找需要有序表。');
    let lo=0,hi=a.length-1;
    push(steps,'目标是 '+x,'先看整段，位置从 1 数起。每次取左右端点编号的平均数，若有小数就向下取整。',[group('位置',range(a.length,1)),group('表内元素',a)]);
    while(lo<=hi){
      const m=Math.floor((lo+hi)/2),v=a[m];path.push(v);
      const groups=[group('本轮可选位置',range(a.length,1),range(hi-lo+1,lo)),group('本轮中间项',a,[m]),group('依次比较',path)];
      const formula='在 ['+(lo+1)+', '+(hi+1)+'] 中，第 '+(m+1)+' 位是 '+v+'。';
      if(v===x){
        push(steps,'找到 '+x+' · 共比较 '+path.length+' 次',formula+'它和目标相等，答案是第 '+(m+1)+' 位。若问 C 数组下标，则写 '+m+'。',groups);
        return steps;
      }
      const bigger=x>v;
      if(bigger)lo=m+1;else hi=m-1;
      push(steps,'第 '+path.length+' 次 · '+(bigger?'只留右半段':'只留左半段'),formula+x+(bigger?' > ':' < ')+v+'，'+(bigger?'左端改为 '+(lo+1):'右端改为 '+(hi+1))+'，刚才比过的那格也排除。',groups);
    }
    push(steps,'查找失败 · 共比较 '+path.length+' 次','左端 '+(lo+1)+' 已超过右端 '+(hi+1)+'，没有剩余位置。这里只计目标与表内关键字的比较次数。',[group('依次比较',path)]);
    return steps;
  });
  offer(4,'散列与线性探查','输入表长 | 非负关键字，可再加 | 查找值。表长 2～13，至少留 1 个空位，初址用关键字除以表长的余数。','7 | 10 17 24 6 13 | 20',text=>{
    const [size,seq,key]=parts(text,2,3,'表长 | 关键字序列 | 可选的查找值');
    const m=number(size,2,13),a=nums(seq,1,m-1,0), q=key===undefined?null:number(key,0), steps=[];
    unique(a);
    const table=Array(m).fill('空'),buckets=range(m).map(()=>[]),counts=[];
    const grid=(hot=[])=>[group('地址',range(m),hot),group('存放的数',table,hot)];
    function pathTo(x) {
      const path=[];let h=x%m;
      while(table[h]!=='空' && table[h]!==x){path.push(h);h=(h+1)%m;}
      path.push(h);return path;
    }
    push(steps,'先画 '+m+' 格，编号从 0 数起','初址 H(k) = k % '+m+'。格子被占就向后试一格，超过 '+(m-1)+' 回到 0。连续被占的长段容易导致聚集。',[group('依次插入',a),...grid()]);
    for(const x of a){
      const path=pathTo(x),h=path.at(-1);
      table[h]=x;counts.push(path.length);buckets[x%m].push(x);
      const desc=path.length===1?'初址为空，直接存下。':'遇到冲突，依次试 '+path.join(' → ')+'，在第一个空格停下。';
      push(steps,'存入 '+x+' · 落在地址 '+h,x+' % '+m+' = '+x%m+'。'+desc+'这次查找它需要探查 '+path.length+' 次。',[...grid([h]),group('经过的地址',path)]);
    }
    if(q!==null){
      const path=pathTo(q),h=path.at(-1);
      push(steps,table[h]===q?'查找 '+q+' 成功':'查找 '+q+' 失败','从地址 '+q%m+' 出发，'+(table[h]===q?'在 '+h+' 找到它。':'在 '+h+' 遇到真正的空位，可以停止。')+'本例把末次访问也算进去，共 '+path.length+' 次。',[...grid([h]),group('访问地址',path)]);
    }
    const hit=counts.reduce((a,b)=>a+b,0);
    push(steps,'成功时平均找几次','按每个已存关键字等可能来算，成功 ASL = ('+counts.join('+')+') / '+a.length+' = '+hit+'/'+a.length+'。装填因子是已存个数除以表长，即 '+a.length+'/'+m+'。',[group('关键字',a),group('成功探查次数',counts)]);
    const fails=range(m).map(h=>{let n=1;while(table[h]!=='空'){n++;h=(h+1)%m;}return n;});
    const miss=fails.reduce((a,b)=>a+b,0);
    push(steps,'失败时平均找几次','假定各个初址等可能，从每一格向后数到空格，空格也算 1 次。失败 ASL = '+miss+'/'+m+'。这次分母是表长。',[...grid(),group('从各初址失败的次数',fails)]);
    push(steps,'换成开散列 · 链地址法','用同一批数重新建表。初址相同的数接到同一条链后面，不再抢占相邻的格子。这里采用尾插，只显示非空桶。',[group('各桶的链',buckets.flatMap((b,i)=>b.length?['桶 '+i+'　'+b.join(' → ')]:[]))]);
    return steps;
  });
  // 内部用对象保存左右链接，每一步只导出全新的树快照。
  function treeData(root) {
    const out=[];
    function walk(n) {
      if(!n)return;
      out.push({id:n.id,label:String(n.v),...(n.l?{left:n.l.id}:{}),...(n.r?{right:n.r.id}:{})});
      walk(n.l);walk(n.r);
    }
    walk(root);return out;
  }
  const inorder = t=>t?[...inorder(t.l),t.v,...inorder(t.r)]:[];
  const height = t=>t?1+Math.max(height(t.l),height(t.r)):0;
  const bf = t=>height(t.l)-height(t.r);
  const node = (v,i)=>({v,id:'n'+i,l:null,r:null});
  function lookup(holder,x){
    let par=holder,side='root';
    const path=[],dirs=[];
    while(par[side]) {
      const t=par[side];path.push(t);
      if(t.v===x)break;
      side=x<t.v?'l':'r';par=t;
      dirs.push(t.v+(side==='l'?' 向左':' 向右'));
    }
    return {par,side,path,dirs};
  }
  offer(4,'二叉查找树','输入互异的插入序列，可加 | 查找值 | 删除值。删双孩子结点时，用左子树的最大数替代。','45 24 53 12 37 93 30 | 35 | 45',text=>{
    const [seq,search,remove]=parts(text,1,3,'插入序列 | 查找值 | 删除值');
    const a=nums(seq,1,12),h={root:null},steps=[];unique(a);
    a.forEach((x,i)=>{
      const {par,side,path,dirs}=lookup(h,x);
      par[side]=node(x,i);
      const groups=[group('插入顺序',a,[i])];
      if(i)groups.push(group('经过的结点',path.map(n=>n.v)));
      push(steps,i?'插入 '+x:'根结点为 '+x,i?'从根出发，比当前数小走左边，大走右边。'+dirs.join('，')+'，遇到空位置放入 '+x+'。':'第一个数直接当根。后面的每个数都从这个根开始比较。',groups,treeData(h.root));
    });
    push(steps,'用中序检查树形','左子树、根、右子树，按这个次序应当读出递增序列。输入次序不同，树形可能不同。',[group('中序',inorder(h.root))],treeData(h.root));
    if(search!==undefined) {
      const x=number(search),{par,side,path,dirs}=lookup(h,x),ok=!!par[side];
      push(steps,'找 '+x+(ok?' · 找到':' · 没找到'),(dirs.length?dirs.join('，')+'。':'')+(ok?'遇到相等的关键字就停。':'到达空指针，查找失败。')+'共比较 '+path.length+' 次。',[group('查找路径',path.map(n=>n.v))],treeData(h.root));
    }
    if(remove!==undefined) {
      const x=number(remove),{par,side,path}=lookup(h,x),old=par[side];
      if(!old){push(steps,'没有 '+x+' 可删','找到了空位置，没有这个结点，树保持原样。',[group('查找路径',path.map(n=>n.v))],treeData(h.root));return steps;}
      let reason='';
      if(old.l&&old.r){
        let father=old,edge='l';
        const route=[old.l.v];
        while(father[edge].r){father=father[edge];edge='r';route.push(father.r.v);}
        const alt=father[edge];
        push(steps,'要删 '+x+'，它有两个孩子','先去左子树，再一直向右走。最后一个结点 '+alt.v+' 是左子树中最大的数，可接替 '+x+'。',[group('寻找前驱',route)],treeData(h.root));
        old.v=alt.v;father[edge]=alt.l;
        reason='用 '+alt.v+' 替换 '+x+'，再删掉旧位置的 '+alt.v+'。'+(alt.l?'把它原来的左孩子 '+alt.l.v+' 接上。':'它原来是叶子，直接断开即可。');
      }else {
        par[side]=old.l||old.r;
        reason=par[side]?'它只有一个孩子，让 '+par[side].v+' 直接顶上。':'它没有孩子，直接去掉该结点。';
      }
      push(steps,'删除 '+x+' 完成',reason+'再检查中序，应该只少了 '+x+'。',[group('删除后的中序',h.root?inorder(h.root):['空树'])],h.root?treeData(h.root):undefined);
    }
    return steps;
  });
  offer(4,'AVL 平衡调整','输入 3～10 个不同整数。可用 30 20 10、10 20 30、30 10 20、10 30 20 试四种旋转。','30 10 20',text=>{
    const a=nums(text,3,10),steps=[],h={root:null};unique(a);
    // d 是要上升的孩子方向。它内侧的子树移交给原来的根。
    function turn(parent,key,d) {
      const opp=d==='l'?'r':'l',old=parent[key],rise=old[d];
      old[d]=rise[opp];rise[opp]=old;parent[key]=rise;
    }
    for(let i=0;i<a.length;++i){
      const x=a[i],{par,side,path}=lookup(h,x);
      par[side]=node(x,i);
      const z=path.slice().reverse().find(n=>Math.abs(bf(n))>1);
      const detail=z?'从新结点往上，第一个失衡点是 '+z.v+'。左高 '+height(z.l)+' 减右高 '+height(z.r)+' 等于 '+bf(z)+'，绝对值超过 1。':'按小左大右放入。每个结点左右子树高度之差的绝对值不超过 1，不用旋转。';
      push(steps,'插入 '+x+(z?' · 出现失衡':' · 仍平衡'),detail,[group('插入顺序',a,[i])],treeData(h.root));
      if(!z)continue;
      const top=lookup(h,z.v),d=bf(z)>1?'l':'r',k=bf(z[d])>0?'l':'r',type=(d+k).toUpperCase();
      if(d!==k){
        const child=z[d].v;
        turn(z,d,k);
        push(steps,type+' · 先对 '+child+(k==='l'?' 右旋':' 左旋'),'从失衡点往新结点的前两步拐了弯。先让 '+z[d].v+' 上升，把这条折线变成同方向。',[group('中序保持递增',inorder(h.root))],treeData(h.root));
      }
      turn(top.par,top.side,d);
      push(steps,type+' · 对 '+z.v+(d==='l'?' 右旋':' 左旋'),'让 '+top.par[top.side].v+' 升为局部根，原根 '+z.v+' 落到它的'+(d==='l'?'右':'左')+'边。中序没有改变，现在重新平衡了。',[group('中序',inorder(h.root))],treeData(h.root));
    }
    return steps;
  });
  offer(4,'外排序与磁盘读写','依次输入文件总块数、每批能排的块数、归并路数。假设每趟完整读写，归并缓冲充足。','50 5 2',text=>{
    const [b,m,k]=nums(text,3,3,1,1000000);
    if(k<2)fail('归并路数至少为 2。');
    let runs=Math.ceil(b/m),pass=0;const steps=[],history=[runs];
    push(steps,'生成 '+runs+' 个初始有序段','共 '+b+' 块，每批最多排 '+m+' 块，'+b+' ÷ '+m+' 向上取整得到 '+runs+' 段。每块读一次、写一次，共 '+2*b+' 次块读写。',[group('初始有序段数',history)]);
    while(runs>1){
      const prev=runs;runs=Math.ceil(runs/k);history.push(runs);++pass;
      push(steps,'第 '+pass+' 趟 · 剩 '+runs+' 段','每 '+k+' 段合成一段。'+prev+' ÷ '+k+' 向上取整得 '+runs+'。本趟又读写 '+2*b+' 块。',[group('从初始段开始',history,[pass])]);
    }
    push(steps,'共 '+pass+' 趟归并','仅算归并为 2 × '+b+' × '+pass+' = '+2*b*pass+' 次块读写。再算上最初分批排序，合计 '+2*b*(pass+1)+' 次。题目只问读或只问写时除以 2。',[group('各阶段段数',history),group('归并趟数、含初始段的块读写总数',[pass,2*b*(pass+1)])]);
    return steps;
  });
})();
