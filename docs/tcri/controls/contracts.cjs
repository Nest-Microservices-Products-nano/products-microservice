/* Static discovery only: never imports application modules, loads .env or executes scripts. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createRequire } = require('node:module');
const workspace = path.resolve(__dirname, '../../..');
const projectRoot = path.resolve(__dirname, '../..');
function compiler() {
  const candidates = [path.join(projectRoot, 'core-ms/package.json'), process.env.TCRI_TYPESCRIPT_ROOT && path.join(process.env.TCRI_TYPESCRIPT_ROOT, 'package.json')].filter(Boolean);
  for (const candidate of candidates) { try { return createRequire(candidate)('typescript'); } catch {} }
  throw new Error('TypeScript parser unavailable. Set TCRI_TYPESCRIPT_ROOT to an existing installation; no dependency is downloaded.');
}
const ts = compiler();
const slash = p => p.replace(/\\/g, '/');
const hash = text => crypto.createHash('sha256').update(text).digest('hex');
const excluded = /(^|\/)(node_modules|dist|build|\.next|\.git|data|scripts|certificates|credentials|keys|docs)(\/|$)/i;
function files(dir,includeTests=false) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(e => {
    const p = path.join(dir,e.name);
    if (e.isSymbolicLink() || excluded.test(slash(p))) return [];
    return e.isDirectory() ? files(p,includeTests) : /\.(ts|tsx|js|jsx|prisma)$/.test(p) && !/\.d\.ts$/.test(p) && (includeTests||!/\.spec\.|\.test\./.test(p)) ? [p] : [];
  }).sort();
}
function safe(s) { return typeof s === 'string' && s.length < 180 && !/[?@\n\r]/.test(s) && !/mongodb(\+srv)?:\/\/|-----BEGIN|eyJ[A-Za-z0-9_-]{20}/i.test(s); }
function literal(n) {
  if (!n) return null;
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return safe(n.text) ? n.text : null;
  if (ts.isObjectLiteralExpression(n)) {
    const cmd = n.properties.find(p => ts.isPropertyAssignment(p) && p.name.getText() === 'cmd');
    const value = cmd && literal(cmd.initializer);
    return value ? `{cmd:${value}}` : null;
  }
  return null;
}
function route(n) {
  const value = literal(n);
  if (value !== null) return value;
  if (n && ts.isTemplateExpression(n)) {
    const s = n.head.text + n.templateSpans.map(p => '${' + (ts.isIdentifier(p.expression) ? p.expression.text : 'dynamic') + '}' + p.literal.text).join('');
    return safe(s) ? s : null;
  }
  return null;
}
function decorators(n) { return ts.canHaveDecorators(n) ? (ts.getDecorators(n) || []) : []; }
function decName(d) { const x=ts.isCallExpression(d.expression)?d.expression.expression:d.expression; return x.getText().split('.').pop(); }
function decArg(d) {return ts.isCallExpression(d.expression)?d.expression.arguments[0]:undefined;}
function guards(n) { return decorators(n).filter(d => ['UseGuards','RequirePermission','Permissions','Roles'].includes(decName(d))).map(d => ({name:decName(d),hash:hash(d.getText())})); }
function parseSource(text, file, serviceId) {
  const sf=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true,/\.tsx$/.test(file)?ts.ScriptKind.TSX:/\.js$/.test(file)?ts.ScriptKind.JS:ts.ScriptKind.TS);
  const records=[];
  const location=n=>({file:slash(file),line:sf.getLineAndCharacterOfPosition(n.getStart(sf)).line+1});
  function emit(n,r) {records.push({serviceId,...r,...location(n),state:'declarada',runtimeVerification:null});}
  function visit(n, context={}) {
    let c=context;
    if (ts.isClassDeclaration(n)) {
      const d=decorators(n).find(d=>decName(d)==='Controller');
      c={...context,className:n.name?.text || 'anonymous',prefix:d?(literal(decArg(d)) || ''):null,guards:guards(n)};
    }
    if (ts.isMethodDeclaration(n)) {
      c={...context,symbol:`${context.className || ''}.${n.name.getText()}`,guards:[...(context.guards||[]),...guards(n)]};
      for(const d of decorators(n)) {
        const kind=decName(d), val=literal(decArg(d));
        if(['Get','Post','Put','Patch','Delete','Options','Head','All'].includes(kind)) {
          emit(n,{transport:'HTTP',direction:'consume',mode:'request/reply',contract:('/'+[context.prefix,val||''].filter(Boolean).join('/')).replace(/\/+/g,'/'),method:kind.toUpperCase(),symbol:c.symbol,parameters:n.parameters.map(p=>({name:p.name.getText(),type:p.type?hash(p.type.getText()):null})),guards:c.guards,bodyHash:n.body?hash(n.body.getText()):null});
        }
        if(['MessagePattern','EventPattern'].includes(kind)) emit(n,{transport:'NATS',direction:'consume',mode:kind==='MessagePattern'?'request/reply':'event',contract:val || '<dynamic>',symbol:c.symbol,parameters:n.parameters.map(p=>({name:p.name.getText(),type:p.type?hash(p.type.getText()):null})),guards:c.guards,bodyHash:n.body?hash(n.body.getText()):null});
        if(kind==='SubscribeMessage') emit(n,{transport:'WebSocket',direction:'consume',mode:'event',contract:val||'<dynamic>',symbol:c.symbol,guards:c.guards});
      }
    }
    if (ts.isClassDeclaration(n) && /Dto$/.test(n.name?.text || '')) {
      emit(n,{transport:'schema',direction:'definition',mode:'DTO',contract:n.name.text,schemaHash:hash(n.getText()),fields:n.members.filter(ts.isPropertyDeclaration).map(p=>({name:p.name.getText(),optional:!!p.questionToken,type:p.type?hash(p.type.getText()):null,defaultHash:p.initializer?hash(p.initializer.getText()):null,validation:decorators(p).map(d=>({name:decName(d),hash:hash(d.getText())}))}))});
    }
    if(ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) emit(n,{transport:'schema',direction:'definition',mode:'type',contract:n.name.text,schemaHash:hash(n.getText())});
    if(ts.isCallExpression(n)) {
      const member=ts.isPropertyAccessExpression(n.expression)?n.expression.name.text:null;
      const receiver=ts.isPropertyAccessExpression(n.expression)?n.expression.expression.getText():'';
      const first=n.arguments[0];
      if(['setGlobalPrefix','useGlobalGuards','useGlobalPipes','connectMicroservice','startAllMicroservices','listen','enableCors'].includes(member)) emit(n,{transport:'configuration',direction:'definition',mode:'bootstrap',contract:member,configurationHash:hash(n.getText()),symbol:c.symbol||'bootstrap'});
      if(['send','emit','publish','subscribe','request'].includes(member)) {
        const value=literal(first);
        if(value!==null || (first && !ts.isObjectLiteralExpression(first) && ['subscribe','request'].includes(member))) {
        const websocket=/socket|server\.to|\.to\(/i.test(receiver), localEvent=/eventEmitter|eventBus|emitter/i.test(receiver), direction=member==='subscribe'?'consume':'produce';
          const payload=n.arguments[1];
          emit(n,{transport:websocket?'WebSocket':localEvent?'local-event':'NATS-candidate',direction,mode:['send','request'].includes(member)?'request/reply':'event',contract:value||'<dynamic>',symbol:c.symbol||'module',receiverKind:websocket?'socket':localEvent?'local-event':'requires-transport-review',payloadFields:payload&&ts.isObjectLiteralExpression(payload)?payload.properties.map(p=>p.name?.getText()).filter(Boolean):[],payloadHash:payload?hash(payload.getText()):null});
        }
      }
      if(['get','post','put','patch','delete','use'].includes(member) && /^(app|router|route)$/i.test(receiver)) {
        const value=route(first); if(value!==null) emit(n,{transport:'HTTP',direction:'consume',mode:'request/reply',contract:value,method:member.toUpperCase(),symbol:c.symbol||'Express route',guards:[],bodyHash:hash(n.getText())});
      }
      const fetchCall=ts.isIdentifier(n.expression) && ['fetch','apiFetch','coreFetch','authFetch','fetchAt'].includes(n.expression.text);
      const axiosCall=member&&['get','post','put','patch','delete'].includes(member)&&/axios|httpService/.test(receiver);
      if(fetchCall || axiosCall) {
        const isAt=ts.isIdentifier(n.expression)&&n.expression.text==='fetchAt';
        const value=route(n.arguments[isAt?1:0]);
        let method=axiosCall?member.toUpperCase():'GET';
        const options=n.arguments[isAt?2:1];
        if(options&&ts.isObjectLiteralExpression(options)) {const m=options.properties.find(p=>ts.isPropertyAssignment(p)&&p.name.getText()==='method'); if(m)method=literal(m.initializer)||'<dynamic>';}
        emit(n,{transport:'HTTP',direction:'produce',mode:'request/reply',contract:value||'<dynamic>',method,symbol:c.symbol||'function',baseHint:isAt?route(n.arguments[0])||'<dynamic>':n.expression.getText(),optionsHash:options?hash(options.getText()):null,callHash:hash(n.getText())});
      }
    }
    ts.forEachChild(n,child=>visit(child,c));
  }
  visit(sf);
  return records;
}
function matchSubject(pattern, subject) {
  if(pattern.startsWith('{cmd:') || subject.startsWith('{cmd:')) return pattern===subject;
  const a=pattern.split('.'), b=subject.split('.');
  for(let i=0;i<a.length;i++){ if(a[i]==='>')return i<b.length; if(i>=b.length || (a[i]!=='*'&&a[i]!==b[i]))return false; }
  return a.length===b.length;
}
function connections(records) {
  const consumers=records.filter(r=>r.direction==='consume' && r.contract!=='<dynamic>' && ['NATS','NATS-candidate','WebSocket'].includes(r.transport));
  return records.filter(r=>r.direction==='produce'&&r.transport==='NATS-candidate').map(p=>({producer:p,consumers:consumers.filter(c=>c.transport!=='WebSocket'&&matchSubject(c.contract,p.contract)),state:'declarada',certainty:'candidate: transport and module activation require review'}));
}
function canonical(r) {
  const {line,runtimeVerification,state,...rest}=r;
  return JSON.stringify(rest);
}
function diff(before,after) {
  const a=new Set(before.map(canonical)),b=new Set(after.map(canonical));
  return {removed:before.filter(r=>!b.has(canonical(r))),added:after.filter(r=>!a.has(canonical(r)))};
}
function discover(frontend,scopeLauncher=false) {
  const rootDirs=scopeLauncher?[]:fs.readdirSync(workspace,{withFileTypes:true}).filter(e=>e.isDirectory()&&!['core-ms','products-launcher','docs','BASES','nats','false','video_analysis'].includes(e.name)&&!e.name.startsWith('.')&&!/frontend|backoffice|bboo|v0-/.test(e.name)).map(e=>e.name==='email-channel'?'email-channel/email-service':e.name);
  const launcher=fs.readdirSync(projectRoot,{withFileTypes:true}).filter(e=>e.isDirectory()&&!['node_modules','scripts','docs','k8s','wait-for-it.sh'].includes(e.name)&&!e.name.startsWith('.')).map(e=>'products-launcher/'+e.name);
  return [...rootDirs,...launcher].map(p=>({serviceId:p==='email-channel/email-service'?'root-email-channel':(p.startsWith('products-launcher/')?'launcher-':'root-')+path.basename(p),path:p.startsWith('products-launcher/')?path.join(projectRoot,p.slice('products-launcher/'.length)):path.join(workspace,p)})).filter(s=>fs.existsSync(path.join(s.path,'src'))).concat(frontend?[{serviceId:'frontend-center',path:frontend}]:[]);
}
function scan(frontend,scopeLauncher=false) {
  const services=discover(frontend,scopeLauncher);
  for(const s of services)if(s.serviceId.startsWith('launcher-'))s.path=path.join(projectRoot,s.serviceId.slice('launcher-'.length));
  const sourceHashes=[],records=[];
  for(const s of services)for(const f of [...files(path.join(s.path,'src'),true),...files(path.join(s.path,'prisma'),true)]){
    const text=fs.readFileSync(f,'utf8'),label=s.serviceId==='frontend-center'?'frontend-center/'+slash(path.relative(s.path,f)):s.serviceId.startsWith('launcher-')?'products-launcher/'+slash(path.relative(projectRoot,f)):slash(path.relative(workspace,f));
    sourceHashes.push({serviceId:s.serviceId,file:label,hash:hash(text)});
    if(!/\.spec\.|\.test\.|\.prisma$/.test(f))records.push(...parseSource(text,label,s.serviceId));
  }
  return {schemaVersion:2,generatedAt:new Date().toISOString(),scope:'static candidates, not runtime verification',services:services.map(s=>({serviceId:s.serviceId,path:slash(path.relative(workspace,s.path))})),sourceHashes,records,connections:connections(records)};
}
if(require.main===module) {
  const args=process.argv.slice(2), frontend=args.includes('--frontend')?args[args.indexOf('--frontend')+1]:undefined;
  const scoped=args.includes('--scope')&&args[args.indexOf('--scope')+1]==='launcher';
  const snapshot=scan(frontend,scoped), out=path.join(projectRoot,'docs/tcri/contracts');
  if(args.includes('--write')){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'candidate.json'),JSON.stringify(snapshot,null,2)+'\n');console.log(JSON.stringify({services:snapshot.services.length,contracts:snapshot.records.length,connections:snapshot.connections.length,output:'candidate.json'}));}
  else if(args.includes('--check')){const baseline=JSON.parse(fs.readFileSync(path.join(out,'baseline.json'),'utf8'));const before=scoped?baseline.records.filter(r=>r.serviceId.startsWith('launcher-')):baseline.records;const result=diff(before,snapshot.records);const sources=scoped?(baseline.sourceHashes||[]).filter(r=>r.serviceId.startsWith('launcher-')):baseline.sourceHashes||[];const drift=diff(sources,snapshot.sourceHashes);console.log(JSON.stringify({removed:result.removed.length,added:result.added.length,sourceChanges:drift.added.length+drift.removed.length,scope:scoped?'launcher':'workspace',policy:'Any drift needs documented review; source hashes conservatively require review, not a semantic proof.'}));process.exitCode=result.removed.length||result.added.length||drift.added.length||drift.removed.length?1:0;}
  else console.log(JSON.stringify({services:snapshot.services.length,contracts:snapshot.records.length,connections:snapshot.connections.length}));
}
module.exports={parseSource,matchSubject,connections,diff,scan,files,workspace,projectRoot};
