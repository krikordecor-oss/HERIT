const {test}=require('node:test'); const assert=require('node:assert/strict'); const {resolveParcel}=require(process.env.HERIT_CADASTRE_JS || '../../.herit-test/cadastre.js');
const f={type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[[[0,0],[1,0],[1,1],[0,0]]]}};
const mock=(features,extra={})=>async()=>Response.json({type:'FeatureCollection',features,...extra});
for(const [name,fn,status] of [['empty',mock([]),'empty'],['single',mock([f]),'candidate'],['multiple',mock([f,f]),'ambiguous'],['truncated',mock([f],{numberMatched:2}),'ambiguous'],['429',async()=>new Response('',{status:429}),'unavailable'],['malformed',mock([{}]),'unavailable'],['network',async()=>{throw Error()},'unavailable']]) test(name,async()=>assert.equal((await resolveParcel(4,44,fn)).status,status));
test('invalid',async()=>assert.equal((await resolveParcel(NaN,44)).status,'invalid'));
test('query',async()=>{await resolveParcel(4,44,async u=>{assert.deepEqual(JSON.parse(u.searchParams.get('geom')).coordinates,[4,44]);assert.equal(u.searchParams.get('source_ign'),'PCI');return Response.json({type:'FeatureCollection',features:[]})})});
