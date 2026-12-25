/* 线性结构与树。所有演示均返回独立快照，前后切换不会污染下一步。 */
(function () {
  'use strict';
  const demos = [];
  const check = (ok, msg) => { if (!ok) throw new Error(msg); };
  const group = (label, items, hot = []) => ({
    label, items: items.slice(), hot: hot.filter(i => Number.isInteger(i) && i >= 0 && i < items.length)
  });
  const mk = (title, detail, groups, tree) => {
    const s = { title, detail, groups };
    if (tree) s.tree = tree;
    return s;
  };
  function clean(value) {
    const t = String(value ?? '').trim().normalize('NFKC').replace(/[−–—]/g, '-');
    check(t && t.length < 220, '请按示例填写一组较短的数据。');
    return t;
  }
  function fields(value, n, hint) {
    const parts = clean(value).split(/[|;；]/).map(x => x.trim());
    check(parts.length === n && parts.every(Boolean), hint);
    return parts;
  }
  function integer(token, low, high, name = '数据') {
    const v = Number(token);
    check(/^[+-]?\d+$/.test(token) && Number.isInteger(v) && v >= low && v <= high,
      name + '请用 ' + low + ' 到 ' + high + ' 之间的整数。');
    return v;
  }
  function values(s, min = 1, max = 10, low = -99, high = 999) {
    if (s === '空' && !min) return [];
    const arr = clean(s).split(/[,\s、]+/).filter(Boolean);
    check(arr.length >= Math.max(1, min) && arr.length <= max,
      '请用空格分开 ' + Math.max(1, min) + ' 到 ' + max + ' 个数。');
    return arr.map(x => integer(x, low, high));
  }
  function ops(s) {
    const a = clean(s).split(/[,\s、]+/).filter(Boolean);
    check(a.length && a.length <= 16, '请填写 1 到 16 步操作，用空格分开。');
    return a.map(x => x === '-' || x === '出' ? null : integer(x, -99, 999, '放入的数'));
  }
  function snapshot(root, focus) {
    const ans = [];
    function copy(t) {
      if (!t) return;
      const a = {id: String(t.id), label: String(t.label)};
      if (t === focus) a.hot = true;
      if (t.left) a.left = String(t.left.id);
      if (t.right) a.right = String(t.right.id);
      ans.push(a);
      copy(t.left); copy(t.right);
    }
    copy(root);
    return ans;
  }
  const seq = (root, order) => {
    const answer = [];
    function visit(t) {
      if (!t) return;
      if (order === '前') answer.push(t);
      visit(t.left);
      if (order === '中') answer.push(t);
      visit(t.right);
      if (order === '后') answer.push(t);
    }
    visit(root);
    return answer;
  };
  const labels = nodes => nodes.map(n => n.label);
  const answerRows = root => ['前','中','后'].map(o => group(o + '序', labels(seq(root, o))));
  function letters(t) {
    const a = [...clean(t).replace(/[\s,、]/g, '').replace(/[a-z]/g, c => c.toUpperCase())];
    check(a.length >= 1 && a.length <= 12 && a.every(c => /^[A-Z0-9一-鿿]$/.test(c)),
      '请输入 1 至 12 个结点。每个结点用一个字母、汉字或一位数字表示。');
    check(new Set(a).size === a.length, '请给每个结点取不同的名字，例如 ABCDE。');
    return a;
  }

  demos.push({
    name: '顺序表插入', day: 1, initial: '10 20 30 | 2 | 15',
    desc: '原数组 | 插入位序 | 新数。原数组最多 10 项，也可写“空”。第 1 位对应下标 0。',
    run(input) {
      const [raw, pos, val] = fields(input, 3, '示例 10 20 30 | 2 | 15。中间是从 1 开始数的位置。');
      const arr = values(raw, 0), n = arr.length;
      const i = integer(pos, 1, n + 1, '插入位序'), x = integer(val, -99, 999, '新数'), k = i - 1;
      arr.push('空');
      const steps = [], indices = arr.map((_, j) => j);
      const push = (t, d, hot) => steps.push(mk(t, d, [group('数组下标', indices, hot), group('数组内容', arr, hot)]));
      push('先换成数组下标', '第 ' + i + ' 位对应 a[' + k + ']。' +
        (k === n ? '这里正好是表尾空位，不必搬数。' : '先从最右边搬，否则会盖掉还没保存的数。'), [k]);
      for (let j = n; j > k; --j) {
        arr[j] = arr[j-1];
        push('把 ' + arr[j] + ' 向右复制一格', '执行 a[' + j + '] = a[' + (j-1) + ']。暂时出现两个相同的值没关系，原来的格子马上会被改写。', [j-1, j]);
      }
      arr[k] = x;
      push('写入 ' + x + '，长度加 1', '执行 a[' + k + '] = ' + x + '。共移动 n-i+1 = ' + (n-k) + ' 项，新长度为 ' + (n+1) + '。', [k]);
      return steps;
    }
  });

  demos.push({
    name: '单链表就地逆置', day: 1, initial: '1 2 3 4',
    desc: '按原顺序输入最多 10 个数，或写“空”。H 是头结点，p 固定指向原来的第一个数。',
    run(input) {
      const a = values(clean(input), 0), n = a.length, steps = [];
      const chain = (hot, label = '从头沿 next 向右读') => group(label, ['H', ...a, '空'], hot);
      steps.push(mk('先找到原首元', n ? 'p = H->next。p 指向第一个数据结点 ' + a[0] + '。每轮只把 p 后面紧挨着的结点移到最前面。' : 'H->next 为空，直接返回。', [chain([1])]));
      for (let i = 0; i < n - 1; ++i) {
        const p = a[i], q = a[i+1], head = a[0], next = i+2 < a.length ? a[i+2] : '空';
        steps.push(mk('第 ' + (i + 1) + ' 轮，记住 q', 'q = p->next。p 仍指 ' + p + '，q 指它后面的 ' + q + '。此时只记住地址，链条还没动。', [chain([i+1, i+2])]));
        a.splice(i+1, 1);
        steps.push(mk('摘下 q，保住后半段', 'p->next = q->next。让 ' + p + ' 越过 ' + q + '，直接连到' + next + '。如果写成 p->next = p->next，箭头就没有改变。', [
          chain([i+1,i+2]), group('q 还指着原后继', [q, '→', next], [0])
        ]));
        steps.push(mk('先让 q 接住当前首元', 'q->next = H->next。让 ' + q + ' 指向 ' + head + '。此时还没改 H，先接好才能保证不丢掉旧链。', [
          chain([1]), group('q 的新指向', [q, '→', head], [0,2])
        ]));
        a.unshift(q);
        steps.push(mk('头结点改指 q', 'H->next = q。' + q + ' 成了新的首元。p 始终指向原来的 ' + p + '，无需把 p 往后移。', [chain([0,1,i+2])]));
      }
      if (n) steps.push(mk('p 没有后继，停止', n === 1 ? '只有一个结点，顺序不变。' : '共搬了 ' + (n-1) + ' 个结点，每次只改三根箭头。时间 O(n)，额外空间 O(1)。', [chain([n,n+1])]));
      return steps;
    }
  });

  demos.push({
    name: '栈与队列对比', day: 1, initial: '4 5 - 6 -',
    desc: '数字表示放入，单独的减号表示取出。各步用空格隔开，最多 16 步。两边同时执行同一串操作。',
    run(input) {
      const plan = ops(input), stack = [], queue = [], outS = [], outQ = [];
      const steps = [];
      function record(t, d, take = false, success = true) {
        steps.push(mk(t, d, [
          group('栈底 → 栈顶',stack,[stack.length-1]),group('栈取出的顺序',outS,take && success ? [outS.length-1] : []),
          group('队头 → 队尾',queue, [take ? 0 : queue.length-1]), group('队列取出的顺序',outQ,take && success ? [outQ.length-1] : [])
        ]));
      }
      record('先画两条空线','右边是栈顶，放入、取出都在右边。队列从右边入队，从左边出队。');
      plan.forEach((x,i) => {
        const title='第 ' + (i+1) + ' 步，';
        if (x !== null) {
          stack.push(x);queue.push(x);
          record(title+'放入 '+x,'栈把 '+x+' 压到顶上，队列把它排到队尾。现在若取出，栈会给 '+stack[stack.length-1]+'，队列会给 '+queue[0]+'。');
        } else if (!stack.length) {
          record(title+'取出失败','两边都是空的。先检查是否为空，不能读到数组外面。',true,false);
        } else {
          outS.push(stack.pop());outQ.push(queue.shift());
          record(title+'各取一个','栈从顶拿出最近放的 '+outS[outS.length-1]+'，队列从头拿出最早排队的 '+outQ[outQ.length-1]+'。', true);
        }
      });
      return steps;
    }
  });

  demos.push({
    name: '循环队列',day:1,initial:'6 | 4 | 10 20 30 - 40',
    desc:'数组长度 M | 初始空队的 f 和 r | 操作串。数字为入队，单独的减号为出队。按课件约定留一格。',
    run(input) {
      const [m,t,raw] = fields(input,3,'按“6 | 4 | 10 20 30 - 40”填写，竖线分隔三段。');
      const M = integer(m,2,12,'数组长度'), tokens = ops(raw);
      let f = integer(t,0,M-1,'初始下标'),r = f;
      const arr = Array(M).fill('空'),steps = [],indices=arr.map((_,i)=>i);
      function add(t,d,hot) {
        const len=(r-f+M)%M;
        steps.push(mk(t,d,[
          group('下标',indices,hot),group('存储格',arr,hot),
          group('指针与长度',['f='+f,'r='+r,'长度='+len,'容量='+(M-1)]),
          group('从队头到队尾',Array.from({length:len},(_,i)=>arr[(f+i+1)%M]))
        ]));
      }
      add('f 和 r 重合，队列为空','f 指队头前一格，r 指队尾。长度 = (r-f+M)%M。出、入队都先移动指针，到了最后一格再走就回到 0。',[f]);
      tokens.forEach((x,i) => {
        const title='第 '+(i+1)+' 步，';
        if (x===null) {
          if(f===r) {add(title+'不能出队','f 与 r 相等，已经空了，指针不动。',[f]);return;}
          const old=f;f=(f+1)%M; const val=arr[f];arr[f]='空';
          add(title+'取出 '+val,'先把 f 从 '+old+' 移到 ('+old+'+1)%'+M+' = '+f+'，再读这一格。图中的“空”表示该格不再属于队列。',[f]);
        } else {
          if((r+1)%M===f) {add(title+'不能放入 '+x,'(r+1)%M 等于 f。要留一个空格区分空和满，所以这次入队失败。',[r,f]);return;}
          const old=r;r=(r+1)%M;arr[r]=x;
          add(title+'放入 '+x,'先把 r 从 '+old+' 移到 ('+old+'+1)%'+M+' = '+r+'，再写入 '+x+'。原来的元素不用搬家。',[r]);
        }
      });
      return steps;
    }
  });

  demos.push({
    name:'完全二叉树遍历',day:2,initial:'RCGFAIDEBH',
    desc:'按层序输入最多 12 个不同字母。默认演示前、中、后序，末尾加 | 中 可以只练中序。',
    run(input) {
      const parts=clean(input).split(/[|;]/).map(t=>t.trim()),chosen=parts[1]?.replace(/序$/,'').replace('先','前');
      check(parts.length===1 || (parts.length===2 && ['前','中','后'].includes(chosen)), '示例 ABCDE | 前。可选前、中、后，或只填层序。');
      const names=letters(parts[0]),nodes=names.map((label,i)=>({id:'n'+(i+1),label}));
      nodes.forEach((t,i)=>{t.left=nodes[2*i+1];t.right=nodes[2*i+2];});
      const root=nodes[0],n=nodes.length;
      const steps=[mk('按层从左到右填满','编号从 1 开始。第 i 个结点的左、右孩子编号是 2i、2i+1。' +
        (n>1?'最后一个 '+names[n-1]+' 编号 '+n+'，是 '+names[Math.floor(n/2)-1]+' 的'+(n%2?'右':'左')+'孩子。':'这里只有根。'),
        [group('编号',nodes.map((_,i)=>i+1),[n-1]),group('层序',names,[n-1])],snapshot(root,nodes[n-1]))];
      const instructions={前:'根 → 左 → 右',中:'左 → 根 → 右',后:'左 → 右 → 根'};
      const reasons={前:'进入这棵子树，先写根',中:'左边已经处理完或为空，现在写根',后:'左右两边都处理完或为空，最后写根'};
      for (const order of (chosen?[chosen]:['前','中','后'])) {
        const arr=[];
        seq(root,order).forEach(t=>{
          arr.push(t.label);
          const j=nodes.indexOf(t);
          const where = j===0?'它是整棵树的根。':'它是 '+nodes[Math.floor((j-1)/2)].label+' 的'+(j%2?'左':'右')+'孩子。';
          steps.push(mk(order+'序第 '+arr.length+' 笔，写 '+t.label,instructions[order]+'。'+where+reasons[order]+' '+t.label+'。',
            [group('已写出的'+order+'序',arr,[arr.length-1])],snapshot(root,t)));
        });
      }
      steps.push(mk('用根的位置核对','前序第一个、中序分开左右两边的那个、后序最后一个，都是 '+root.label+'。三串中每个字母都恰好出现一次。',answerRows(root),snapshot(root,root)));
      return steps;
    }
  });

  function reconstruction(first) {
    const name=first?'前':'后', target=first?'后':'前', take=first?'第一个':'最后一个';
    return {
      name:name+'序＋中序重构',day:2,initial:(first?'ABFHIEDJC':'FIHBJDCEA')+' | FBHIADJEC',
      desc:'按“'+name+'序 | 中序”输入两串相同的结点，每个结点用一个不同字母表示，最多 12 个。',
      run(input) {
        const [a,b]=fields(input,2,'请用竖线分开'+name+'序和中序。').map(letters);
        check(a.length===b.length && a.every(v=>b.includes(v)), '两串必须包含完全相同的结点，请检查漏写、多写或重复的字母。');
        const steps=[];
        let root=null;
        function place(arr,mid,parent,side) {
          if(!arr.length)return;
          const idx=first?0:arr.length-1,label=arr[idx],k=mid.indexOf(label);
          check(k>=0,'这两串顺序不相容。子段 '+mid.join('')+' 中找不到应当作为根的 '+label+'，请检查顺序。');
          const t={id:'node'+steps.length,label};
          if(parent)parent[side]=t;
          else root=t;
          const rest=first?arr.slice(1):arr.slice(0,-1);
          const left=rest.slice(0,k),right=rest.slice(k);
          const tName=parent?label+' 接到 '+parent.label+' 的'+(side==='left'?'左':'右')+'边':'整棵树的根是 '+label;
          const reason='取当前'+name+'序的'+take+'字符 '+label+'。' + (arr.length===1?'这段只有一个结点，它是叶子。':
            '中序在 '+label+' 处分开，左边 '+k+' 个，右边 '+right.length+' 个。去掉根后，把剩余的'+name+'序按相同个数分给左右。');
          steps.push(mk(tName,reason,[group('当前'+name+'序',arr,[idx]),group('当前中序',mid,[k]),
            group('左子树的'+name+'序',left.length?left:['空']),group('右子树的'+name+'序',right.length?right:['空'])],snapshot(root,t)));
          place(left,mid.slice(0,k),t,'left');place(right,mid.slice(k+1),t,'right');
        }
        place(a,b,null,null);
        steps.push(mk('还原完成，求'+target+'序','先核对给出的两串。再按'+(first?'左、右、根':'根、左、右')+'逐个写，得 '+labels(seq(root,target)).join('')+'。',answerRows(root),snapshot(root)));
        return steps;
      }
    };
  }
  demos.push(reconstruction(true),reconstruction(false));

  demos.push({
    name:'哈夫曼建树与编码',day:2,initial:'2 4 7 12 18 30 45 71',
    desc:'输入 2 至 8 个正整数权值，每个不超过 99。左边记 0，右边记 1。相同权值按先出现的先取。',
    run(input) {
      const ws=values(input,2,8,1,99);
      const leaves=ws.map((label,i)=>({id:'h'+i,label,i}));
      const rank=(a,b)=>a.label-b.label || a.i-b.i;
      const todo=leaves.slice().sort(rank), sums=[],steps=[];
      let wpl=0;
      steps.push(mk('圈出最小的两个权值','每个数先各自当一棵小树。反复合并最小的两棵，新权值也要放回去一起比。',[group('待合并的权值',labels(todo),[0,1])]));
      while(todo.length>1) {
        const before=labels(todo),left=todo.shift(),right=todo.shift(),label=left.label+right.label;
        const i=ws.length+sums.length, t={id:'h'+i,i,left,right,label};
        todo.push(t);todo.sort(rank);sums.push(label);wpl+=label;
        steps.push(mk('第 '+sums.length+' 次，'+left.label+' + '+right.label+' = '+label,
          (todo.length>1?'图中只画本次合成的子树。把 '+label+' 放回去，下一对取 '+todo[0].label+' 和 '+todo[1].label+'。':'只剩根 '+label+'，它等于全部原始权值之和。')+
          '每次合并让这些叶子多走一条边，累计 WPL 为 '+wpl+'。',
          [group('合并前',before,[0,1]),group('放回并排好',labels(todo),[todo.indexOf(t)]),group('每轮新权值',sums,[sums.length-1])],snapshot(t,t)));
      }
      const root=todo[0],codes=[],paths=[];
      function trace(t,code,path) {
        const more=[...path,t.label];
        if(!t.left){codes[t.i]=code;paths[t.i]=more;return;}
        trace(t.left,code+'0',more);trace(t.right,code+'1',more);
      }
      trace(root,'',[]);
      const names=leaves.map((t,i)=>ws.filter(x=>x===t.label).length===1?String(t.label):t.label+'(第'+(i+1)+'项)');
      leaves.forEach((leaf,i)=>{
        steps.push(mk('从根读到权值 '+names[i], '沿 '+paths[i].join(' → ')+'，左写 0，右写 1。读得 '+codes[i]+'，共 '+codes[i].length+' 位。走到叶子就停。',[
          group('这条路径的编码',[...codes[i]]),group('已读出的码字',codes.slice(0,i+1).map((c,j)=>names[j]+'→'+c),[i])
        ],snapshot(root,leaf)));
      });
      steps.push(mk('WPL = '+wpl+'，再除以总权值','合并结果相加为 '+sums.join(' + ')+' = '+wpl+'。平均码长 '+wpl+'/'+root.label+' ≈ '+(wpl/root.label).toFixed(2)+' 位/符号。解码时从根出发，到叶子就输出，再回到根。',[
        group('权值与码字',codes.map((c,j)=>names[j]+'→'+c)),group('权值乘码长',ws.map((w,i)=>w+'×'+codes[i].length))
      ],snapshot(root,root)));
      return steps;
    }
  });
  window.TREEDEMOS=demos;
})();
