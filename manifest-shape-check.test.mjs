import test from 'node:test';
import assert from 'node:assert/strict';
import {check} from './manifest-shape-check.mjs';

test('reports missing manifest separately from malformed object',()=>{
  assert.equal(check({default:{name:'fx'},plugin:'data'}).state,'missing-manifest-export');
  assert.deepEqual(check({default:{manifest:null}}).candidates[0].issues,[{field:'manifest',reason:'not-object',actual:'null'}]);
});
test('finds the missing type in a real manifest',()=>{
  const result=check({default:{manifest:{name:'effects-notype'}}},'effects');
  assert.equal(result.state,'invalid-manifest');
  assert.deepEqual(result.candidates[0].issues,[{field:'type',reason:'missing'}]);
});
test('reports numeric name precisely',()=>{
  const result=check({plugin:{manifest:{name:8,type:'effects'}}},'effects');
  assert.deepEqual(result.candidates[0].issues,[{field:'name',reason:'not-string',actual:'number'}]);
});
test('reports mismatch and does not select arbitrary candidate',()=>{
  const result=check({a:{manifest:{name:'a',type:'lang'}},b:{manifest:{name:'b',type:'effects'}}},'effects');
  assert.equal(result.state,'one-matching-shape');
  assert.deepEqual(result.candidates[0].issues,[{field:'type',reason:'unexpected-value',expected:'effects',actual:'lang'}]);
  assert.equal(check({a:{manifest:{name:'a',type:'effects'}},b:{manifest:{name:'b',type:'effects'}}},'effects').state,'multiple-matching-shapes');
});
test('rejects arrays and whitespace-only names',()=>{
  assert.throws(()=>check([]),/JSON object/);
  assert.equal(check({default:{manifest:{name:'   ',type:'lang'}}}).candidates[0].issues[0].reason,'blank');
});
