const fs=require('node:fs'),path=require('node:path');
const {parseSource,files,diff}=require('./contracts.cjs');
const serviceRoot=path.resolve(__dirname,'../../..'),baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'baseline.json'),'utf8'));
const crypto=require('node:crypto'),sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const records=[],sources=[];
for(const f of [...files(path.join(serviceRoot,'src'),true),...files(path.join(serviceRoot,'prisma'),true)]){
 const text=fs.readFileSync(f,'utf8'),file=baseline.sourcePrefix+path.relative(serviceRoot,f).replace(/\\/g,'/');
 sources.push({serviceId:baseline.serviceId,file,hash:sha(text)});
 if(!/\.spec\.|\.test\.|\.prisma$/.test(f))records.push(...parseSource(text,file,baseline.serviceId));
}
const contracts=diff(baseline.records,records),code=diff(baseline.sourceHashes,sources);
console.log(JSON.stringify({serviceId:baseline.serviceId,removed:contracts.removed.length,added:contracts.added.length,sourceChanges:code.added.length+code.removed.length,policy:'Conservative drift review, not semantic compatibility proof'}));
process.exitCode=contracts.added.length||contracts.removed.length||code.added.length||code.removed.length?1:0;
