import {chromium} from 'playwright';import fs from 'fs';
const S={
bjork_a:{preset:'Aspen Medium',hojd:6.4,blad:'tex/bjork.png',bark:'tex/birch',patch:"o.seed=18020;o.branch.start[1]=0.34;o.branch.children[0]=17;o.branch.children[1]=3;o.leaves.count=15;o.leaves.size=4.2;o.branch.sections[0]=9;o.branch.sections[1]=5;o.branch.sections[2]=4;o.branch.segments[0]=8;o.branch.segments[1]=4;o.branch.segments[2]=3;o.branch.length[1]=11;o.branch.angle[1]=62;o.branch.gnarliness[0]=0.09;o.branch.radius[0]=0.85"},
bjork_b:{preset:'Aspen Medium',hojd:6.4,blad:'tex/bjork.png',bark:'tex/birch',patch:"o.seed=4711;o.branch.start[1]=0.28;o.branch.children[0]=18;o.branch.children[1]=3;o.leaves.count=15;o.leaves.size=4.2;o.branch.sections[0]=9;o.branch.sections[1]=5;o.branch.sections[2]=4;o.branch.segments[0]=8;o.branch.segments[1]=4;o.branch.segments[2]=3;o.branch.length[1]=13;o.branch.angle[1]=58;o.branch.gnarliness[0]=0.12;o.branch.radius[0]=0.8"},
gran:{preset:'Pine Small',hojd:7,blad:'tex/gran.png',bark:'tex/pine',patch:"o.branch.sections[0]=8;o.branch.sections[1]=3;o.branch.segments[0]=7;o.branch.segments[1]=3;o.branch.start[1]=0.06;o.branch.gnarliness[0]=0;o.branch.children[0]=Math.round(o.branch.children[0]*1.15);o.leaves.count=Math.round(o.leaves.count*0.8);o.leaves.size*=1.5;o.leaves.start=0.0;o.branch.length[1]*=1.1"},
ek:{preset:'Oak Medium',hojd:6.5,blad:'tex/ek.png',bark:'tex/oak',patch:"for(const k of [0,1,2,3]){o.branch.sections[k]=Math.max(3,Math.round(o.branch.sections[k]*0.5));o.branch.segments[k]=Math.max(3,Math.round(o.branch.segments[k]*0.7))}o.leaves.size*=1.25"},
buske:{preset:'Bush 1',hojd:1.7,blad:'tex/ask.png',bark:'tex/oak',patch:"for(const k of [0,1,2,3]){o.branch.sections[k]=3;o.branch.segments[k]=3}o.leaves.count=Math.round(o.leaves.count*0.6);o.leaves.size*=1.25"}};
const val=process.argv[2];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1600,height:900}});p.on('pageerror',e=>console.log(e.message));
await p.goto('http://localhost:18500/gen/trad.html');await p.waitForFunction(()=>window.klar);
await p.evaluate(()=>{window.alla=[]});
for(const [n,s] of Object.entries(S)){if(val&&!n.includes(val))continue;console.log(n,JSON.stringify(await p.evaluate(s=>bygg(s),s)));fs.writeFileSync(`/home/claude/gen/${n}.glb`,Buffer.from(await p.evaluate(()=>exportera()),'base64'));await p.evaluate(()=>{alla.push(modell)})}
await p.evaluate(()=>foto(alla));
fs.writeFileSync('/home/claude/trad.jpg',Buffer.from((await p.evaluate(()=>c.toDataURL('image/jpeg',.9))).split(',')[1],'base64'));await b.close();
