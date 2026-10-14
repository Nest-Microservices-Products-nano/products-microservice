const {test}=require('node:test');
const assert=require('node:assert/strict');
const {parseSource,matchSubject,connections,diff}=require('./contracts.cjs');
test('HTTP guards and DTO validation drift is detected',()=>{
 const src=`@Controller('orders') class C { @UseGuards(TenantGuard) @Post(':id') create(@Body() dto: OrderDto) { return this.client.send('orders.create', {companyId:dto.companyId}); } } class OrderDto { @IsString() companyId: string; }`;
 const before=parseSource(src,'src/controller.ts','orders');
 assert.equal(before.find(r=>r.transport==='HTTP').contract,'/orders/:id');
 assert.equal(before.find(r=>r.transport==='HTTP').guards[0].name,'UseGuards');
 assert.equal(before.find(r=>r.transport==='schema').fields[0].validation[0].name,'IsString');
 assert.ok(diff(before,parseSource(src.replace('@UseGuards(TenantGuard)','').replace('@IsString()',''),'src/controller.ts','orders')).removed.length>=2);
});
test('request patterns match object cmd and NATS wildcards conservatively',()=>{
 assert.ok(matchSubject('channel.*.received','channel.email.received'));
 assert.ok(matchSubject('channel.>','channel.email.received'));
 assert.ok(!matchSubject('channel.>','channel'));
 assert.ok(!matchSubject('{cmd:create_product}','create_product'));
 const records=[...parseSource(`class A { f(){this.client.send('createOrder',{});} }`,'a.ts','gateway'),...parseSource(`class B { @MessagePattern('createOrder') f(){} }`,'b.ts','orders'),...parseSource(`class C { @MessagePattern('createOrder') f(){} }`,'c.ts','transactions')];
 assert.equal(connections(records)[0].consumers.length,2);
 assert.equal(connections(records)[0].state,'declarada');
});
test('scanner does not leak literal credentials or execute modules',()=>{
 const src=`throw new Error('must not execute'); class A { f(){this.client.send('orders.create',{password:'private-value'}); fetch('https://user:private-value@example.com/path');} }`;
 const result=JSON.stringify(parseSource(src,'src/a.ts','a'));
 assert.ok(!result.includes('private-value'));
 assert.ok(!result.includes('https://user'));
});
test('HTTP dynamic routes remain candidates and line shifts are not drift',()=>{
 const src="fetch(`${API_BASE}/api/tasks/${id}`,{method:'PATCH'});";
 const a=parseSource(src,'a.ts','front'),b=parseSource('\n'+src,'a.ts','front');
 assert.equal(a[0].method,'PATCH');assert.equal(a[0].contract,'${API_BASE}/api/tasks/${id}');assert.deepEqual(diff(a,b),{removed:[],added:[]});
});
test('authorization, tenant payload, global guards, prefixes and DTO defaults trigger review',()=>{
 const src=`app.setGlobalPrefix('api'); app.useGlobalGuards(new AuthGuard()); fetch('/orders',{method:'POST',headers:{Authorization:token},body:JSON.stringify({companyId})}); class Dto { limit: number = 20; } interface Response { companyId: string; }`;
 const before=parseSource(src,'a.ts','a');
 for(const text of [src.replace('headers:{Authorization:token},',''),src.replace('JSON.stringify({companyId})','JSON.stringify({})'),src.replace("app.setGlobalPrefix('api');",''),src.replace('app.useGlobalGuards(new AuthGuard());',''),src.replace('= 20','= 200'),src.replace('companyId: string','companyId?: string')])assert.ok(diff(before,parseSource(text,'a.ts','a')).removed.length>0);
});
test('known local emitters are not paired as NATS producers',()=>{const r=parseSource(`class A { f(){this.eventEmitter.emit('same',{});} @MessagePattern('same') g(){} }`,'a.ts','a');assert.equal(connections(r).length,0);});
test('security-related contract names are retained without payload values',()=>{const r=parseSource(`class A { @MessagePattern('auth.reset.password') reset(){} f(){this.client.send('auth.reset.password',{password:'private-value'});} }`,'a.ts','a');assert.equal(connections(r)[0].consumers.length,1);assert.ok(!JSON.stringify(r).includes('private-value'));});
