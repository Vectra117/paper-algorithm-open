const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={window:{},document:{getElementById:()=>null},localStorage:{getItem:()=>null},console,clearInterval,setInterval};
vm.createContext(ctx);
const dir=path.resolve(__dirname,'../dist');
for(const f of ['linear-tree.js','sorting-search.js','extra-quiz.js','app.js']){
 vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),ctx,{filename:f});
}
const {demos,lessons,quiz}=vm.runInContext('({demos,lessons,quiz})',ctx);
assert.equal(lessons.length,24);assert.equal(demos.length,22);assert.equal(quiz.length,80);
for(const q of quiz){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);assert.ok(q.hint&&q.why&&q.page>=1&&q.page<=14)}
for(const x of demos){let frames=x.run(x.initial);assert.ok(frames.length>0,x.name);assert.ok(frames.every(f=>typeof f.title==='string'&&typeof f.detail==='string'),x.name);console.log('PASS',x.name,frames.length)}
console.log('PASS',lessons.length,'lessons',quiz.length,'questions');
