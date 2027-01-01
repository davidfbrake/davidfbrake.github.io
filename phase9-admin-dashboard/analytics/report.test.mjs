import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSyntheticPlan, buildSyntheticView, renderSyntheticView } from './report.mjs';

const AS_OF='2026-12-31';
const PRESET='7d';
const headers=['activeUsers','sessions','screenPageViews'].map(name=>({name,type:'TYPE_INTEGER'}));
const metadata={timeZone:'America/New_York'};
const valueRow=values=>({metricValues:values.map(value=>({value:String(value)}))});
const dayRow=(day,values)=>({dimensionValues:[{value:day}],...valueRow(values)});
const total={metricHeaders:headers,rows:[valueRow([11,21,35])],rowCount:1,metadata};
const dates=['20261224','20261225','20261226','20261227','20261228','20261229','20261230'];
const daily={metricHeaders:headers,dimensionHeaders:[{name:'date'}],rows:dates.map(day=>dayRow(day,[4,3,5])),rowCount:7,metadata};
function blocked(result) {
  assert.equal(result.connected,false);
  assert.equal(result.synthetic,true);
  assert.equal(result.writesEnabled,false);
}
test('7, 30 and 90 days select only completed dates and fixed aggregate metrics',()=>{
  for(const preset of ['7d','30d','90d']){
    const result=buildSyntheticPlan(preset,AS_OF);
    assert.equal(result.ok,true);
    blocked(result);
    assert.equal(result.period.endDate,'2026-12-30');
    assert.equal(result.period.dates.length,Number(preset.slice(0,-1)));
    assert.equal(result.requests.daily.limit,preset.slice(0,-1));
    assert.equal(result.requests.totals.limit,'1');
    assert.equal(result.requests.totals.dimensions,undefined);
    assert.deepEqual(result.requests.daily.dimensions,[{name:'date'}]);
    for(const query of Object.values(result.requests)){
      assert.deepEqual(query.metrics,headers.map(({name})=>({name})));
      assert.equal(query.dimensionFilter.filter.fieldName,'hostName');
      assert.equal(query.dimensionFilter.filter.stringFilter.value,'davidbrake.me');
      assert.equal(query.dimensionFilter.filter.stringFilter.matchType,'EXACT');
      assert.equal(query.returnPropertyQuota,true);
      assert.equal(query.property,undefined);
      assert.equal(query.endpoint,undefined);
    }
  }
});
test('7-day range excludes today and handles month and year boundaries',()=>{
  assert.equal(buildSyntheticPlan('7d','2027-01-03').period.startDate,'2026-12-27');
  assert.equal(buildSyntheticPlan('7d','2027-01-03').period.endDate,'2027-01-02');
  assert.ok(buildSyntheticPlan('7d','2028-03-01').period.dates.includes('2028-02-29'));
});
for(const value of ['1d','1000d','constructor','__proto__','https://example.test','7d?property=x',{},null]){
  test('rejects invalid preset '+JSON.stringify(value),()=>{
    const result=buildSyntheticPlan(value,AS_OF);
    assert.equal(result.ok,false);assert.equal(result.code,'PRESET_NOT_ALLOWED');blocked(result);
  });
}
for(const date of ['2026-02-30','2026-13-01','2026-12-31T00:00Z','1999-12-31','2000-01-02','tomorrow',null]){
  test('rejects invalid reference date '+String(date),()=>{
    const result=buildSyntheticPlan(PRESET,date);
    assert.equal(result.ok,false);assert.equal(result.code,'INVALID_REFERENCE_DATE');blocked(result);
  });
}
test('uses distinct period users, not sum of daily user counts',()=>{
  const result=buildSyntheticView(PRESET,AS_OF,total,daily);
  assert.equal(result.ok,true);assert.equal(result.status,'complete');
  assert.equal(result.totals.activeUsers,11);
  assert.equal(result.daily.reduce((sum,day)=>sum+day.values.activeUsers,0),28);
  assert.equal(result.totals.sessions,21);assert.equal(result.totals.screenPageViews,35);
  assert.equal(result.timeZone,metadata.timeZone);
  assert.match(result.note,/not summed/);blocked(result);
});
test('sorts out-of-order daily rows into increasing dates',()=>{
  const reversed={...daily,rows:[...daily.rows].reverse()};
  const result=buildSyntheticView(PRESET,AS_OF,total,reversed);
  assert.equal(result.ok,true);
  assert.deepEqual(result.daily.map(x=>x.date.replaceAll('-','')),dates);
});
test('explicit zeros remain zero, not unavailable',()=>{
  const result=buildSyntheticView(PRESET,AS_OF,{...total,rows:[valueRow([0,0,0])]},daily);
  assert.equal(result.totals.activeUsers,0);
});
test('missing dates remain unavailable, never zero',()=>{
  const result=buildSyntheticView(PRESET,AS_OF,total,{...daily,rows:daily.rows.slice(1),rowCount:6});
  assert.equal(result.ok,true);assert.equal(result.status,'partial');
  assert.equal(result.daily[0].values,null);
  assert.equal(result.daily[1].values.activeUsers,4);
  assert.match(result.warnings.join(' '),/no reported values/);
});
test('empty reports do not present invented totals or daily activity',()=>{
  const result=buildSyntheticView(PRESET,AS_OF,{...total,rows:[],rowCount:0},{...daily,rows:[],rowCount:0});
  assert.equal(result.ok,true);assert.equal(result.status,'no-summary');assert.equal(result.totals,null);
  assert.ok(result.daily.every(day=>day.values===null));
});
for(const flag of [
  {subjectToThresholding:true},{dataLossFromOtherRow:true},{samplingMetadatas:[{}]},
  {dataTruncationReasons:[{}]},{schemaRestrictionResponse:{activeMetricRestrictions:[{}]}},
  {emptyReason:'arbitrary upstream text not shown'},
]){
  test('suppresses figures when response has reporting limitations: '+Object.keys(flag)[0],()=>{
    const result=buildSyntheticView(PRESET,AS_OF,{...total,metadata:{...metadata,...flag}},daily);
    assert.equal(result.ok,true);assert.equal(result.status,'limited');assert.equal(result.totals,null);
    assert.ok(result.daily.every(day=>day.values===null));
    assert.doesNotMatch(JSON.stringify(result),/arbitrary upstream text not shown/);blocked(result);
  });
}
for(const [name,t,d,code] of [
  ['missing report',null,daily,'INVALID_REPORT'],
  ['wrong metric order',{...total,metricHeaders:[...headers].reverse()},daily,'INVALID_REPORT'],
  ['wrong metric type',{...total,metricHeaders:headers.map(h=>({...h,type:'TYPE_FLOAT'}))},daily,'INVALID_REPORT'],
  ['extra metric',{...total,metricHeaders:[...headers,{name:'purchaseRevenue',type:'TYPE_INTEGER'}]},daily,'INVALID_REPORT'],
  ['wrong dimension',total,{...daily,dimensionHeaders:[{name:'pagePathPlusQueryString'}]},'INVALID_REPORT'],
  ['incomplete response',total,{...daily,rowCount:9},'INVALID_REPORT'],
  ['too many total rows',{...total,rows:[total.rows[0],total.rows[0]],rowCount:2},daily,'INVALID_REPORT'],
  ['negative count',{...total,rows:[valueRow([-1,21,35])]},daily,'INVALID_REPORT'],
  ['fractional count',{...total,rows:[valueRow(['1.5',21,35])]},daily,'INVALID_REPORT'],
  ['overflow count',{...total,rows:[valueRow(['9007199254740992',21,35])]},daily,'INVALID_REPORT'],
  ['injected count',{...total,rows:[valueRow(['<script>test</script>',21,35])]},daily,'INVALID_REPORT'],
  ['unexpected date',total,{...daily,rows:[dayRow('20261231',[1,2,3])],rowCount:1},'UNEXPECTED_DATE'],
  ['duplicate dates',total,{...daily,rows:[daily.rows[0],daily.rows[0]],rowCount:2},'UNEXPECTED_DATE'],
  ['invalid timezone',{...total,metadata:{timeZone:'<script>'}},daily,'INVALID_REPORT'],
  ['timezone disagreement',total,{...daily,metadata:{timeZone:'America/Los_Angeles'}},'TIMEZONE_MISMATCH'],
]){
  test('rejects '+name,()=>{
    const result=buildSyntheticView(PRESET,AS_OF,t,d);
    assert.equal(result.ok,false);assert.equal(result.code,code);blocked(result);
    assert.equal(result.totals,undefined);
  });
}
test('renders accessible synthetic report with clear labels, no analytics tags or external assets',()=>{
  const result=renderSyntheticView(PRESET,AS_OF,total,daily);
  assert.equal(result.ok,true);blocked(result);
  assert.match(result.html,/Demonstration data — not live/);
  assert.match(result.html,/<caption>Daily activity \(synthetic\)<\/caption>/);
  assert.match(result.html,/<th scope="row">2026-12-24<\/th>/);
  assert.match(result.html,/<dt>Active users<\/dt><dd>11<\/dd>/);
  assert.doesNotMatch(result.html,/<script|<iframe|<img|https?:\/\/|gtag|analyticsdata\.googleapis/i);
  assert.ok(Object.isFrozen(result)&&Object.isFrozen(result.daily));
});
test('invalid output avoids reflecting upstream error content',()=>{
  const result=renderSyntheticView(PRESET,AS_OF,{...total,rows:[valueRow(['<script>synthetic_marker</script>',1,1])]},daily);
  assert.equal(result.ok,false);assert.doesNotMatch(JSON.stringify(result),/synthetic_marker/);blocked(result);
});
