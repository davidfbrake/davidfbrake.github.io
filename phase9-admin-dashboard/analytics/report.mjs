// UNDEPLOYED, synthetic analytics design. No HTTP, credentials, property IDs,
// OAuth, access tokens, tracking tags, persistence, or live data access.
const PRESETS = Object.freeze({'7d':7, '30d':30, '90d':90});
const METRICS = Object.freeze(['activeUsers', 'sessions', 'screenPageViews']);
const METRIC_LABELS = Object.freeze(['Active users', 'Sessions', 'Page and screen views']);
const PUBLIC_HOST = 'davidbrake.me';
const DAY = 86400000;
const LIMIT = 90;
const LOCK = Object.freeze({ synthetic: true, connected: false, writesEnabled: false });

function freeze(value) {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}
function error(code) { return freeze({ok:false, code, ...LOCK}); }
function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(value));
}
function isoDate(value) {
  if (typeof value !== 'string' || !/^20[0-9]{2}-[0-9]{2}-[0-9]{2}$/.test(value)) return null;
  const ms=Date.parse(value+'T00:00:00.000Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10)!==value) return null;
  return ms;
}
function dateString(ms) { return new Date(ms).toISOString().slice(0,10); }
function compact(value) { return value.replaceAll('-',''); }

// asOf is an explicitly supplied synthetic calendar date. In production the
// trusted server must derive it in the verified GA property timezone, never
// from a client-supplied arbitrary date, dimension, property or endpoint.
export function buildSyntheticPlan(preset, asOf) {
  if (typeof preset !== 'string' || !Object.hasOwn(PRESETS,preset)) return error('PRESET_NOT_ALLOWED');
  const now=isoDate(asOf);
  if (now===null || now-PRESETS[preset]*DAY < Date.UTC(2000,0,1)) return error('INVALID_REFERENCE_DATE');
  const dayCount=PRESETS[preset];
  const startDate=dateString(now-dayCount*DAY), endDate=dateString(now-DAY);
  const dates=Array.from({length:dayCount},(_,i)=>dateString(now-(dayCount-i)*DAY));
  const common = { dateRanges:[{startDate,endDate}], metrics:METRICS.map(name=>({name})),
    dimensionFilter:{filter:{fieldName:'hostName',stringFilter:{matchType:'EXACT',value:PUBLIC_HOST,caseSensitive:false}}},
    returnPropertyQuota:true };
  // Separate date-dimension and period-total queries. Active users are distinct
  // for the entire range; daily active user counts must not be added together.
  const totals = {...common, limit:'1'};
  const daily = {...common, dimensions:[{name:'date'}], orderBys:[{dimension:{dimensionName:'date'}}], limit:String(dayCount)};
  return freeze({ok:true, ...LOCK, period:{preset,startDate,endDate,dates},publicHost:PUBLIC_HOST, requests:{totals,daily}});
}
function count(value) {
  if (typeof value!=='string' || !/^(0|[1-9][0-9]{0,15})$/.test(value)) return null;
  const n=Number(value);
  return Number.isSafeInteger(n) && n>=0 ? n : null;
}
function metricValues(row) {
  if (!isObject(row) || !Array.isArray(row.metricValues) || row.metricValues.length!==METRICS.length) return null;
  const parsed=row.metricValues.map(cell=>isObject(cell)?count(cell.value):null);
  if(parsed.some(n=>n===null)) return null;
  return Object.fromEntries(METRICS.map((name,i)=>[name,parsed[i]]));
}
function timezone(value) {
  if(typeof value!=='string' || !/^[A-Za-z0-9_+\-/]{1,80}$/.test(value)) return null;
  try { new Intl.DateTimeFormat('en-US',{timeZone:value}); return value; } catch { return null; }
}
function inspectMetadata(meta) {
  if(!isObject(meta) || !timezone(meta.timeZone)) return null;
  // For limited or sampled responses, hide counts rather than silently treating
  // suppressed/aggregated data as complete. Never echo upstream free-text reasons.
  const warnings=[];
  for(const [key, label] of [['subjectToThresholding','Thresholding may restrict results.'],['dataLossFromOtherRow','Some results may have been grouped.']]) {
    if(meta[key]!==undefined && typeof meta[key]!=='boolean') return null;
    if(meta[key]) warnings.push(label);
  }
  for(const [key,label] of [['samplingMetadatas','Report uses sampled data.'],['dataTruncationReasons','Report is truncated.']]) {
    if(meta[key]!==undefined && !Array.isArray(meta[key])) return null;
    if(meta[key]?.length) warnings.push(label);
  }
  if(meta.schemaRestrictionResponse!==undefined) {
    if(!isObject(meta.schemaRestrictionResponse)) return null;
    const restrictions=meta.schemaRestrictionResponse.activeMetricRestrictions;
    if(restrictions!==undefined && !Array.isArray(restrictions)) return null;
    if(restrictions?.length) warnings.push('Metric restrictions apply.');
  }
  if(meta.emptyReason!==undefined && typeof meta.emptyReason!=='string') return null;
  if(meta.emptyReason) warnings.push('Provider reported an empty result.');
  return {timeZone:meta.timeZone,warnings};
}
function inspect(report, daily) {
  if(!isObject(report) || !Array.isArray(report.metricHeaders) ||
    report.metricHeaders.length!==METRICS.length ||
    !report.metricHeaders.every((h,i)=>isObject(h)&&h.name===METRICS[i]&&h.type==='TYPE_INTEGER')) return null;
  const dims=report.dimensionHeaders??[];
  if(!Array.isArray(dims) || (daily ? dims.length!==1 || !isObject(dims[0]) || dims[0].name!=='date' : dims.length!==0)) return null;
  const rows=report.rows??[];
  if(!Array.isArray(rows) || rows.length>(daily?LIMIT:1)) return null;
  // Missing rowCount is acceptable only for a truly empty response, not a
  // response with rows. Truncation is never represented as zero activity.
  const rowCount=report.rowCount??(rows.length===0?0:null);
  if(!Number.isSafeInteger(rowCount)||rowCount<0||rowCount!==rows.length) return null;
  const meta=inspectMetadata(report.metadata);
  if(!meta) return null;
  return {rows, meta};
}

export function buildSyntheticView(preset, asOf, totalReport, dailyReport) {
  const plan=buildSyntheticPlan(preset,asOf);
  if(!plan.ok) return plan;
  try {
    const total=inspect(totalReport,false), trend=inspect(dailyReport,true);
    if(!total || !trend) return error('INVALID_REPORT');
    if(total.meta.timeZone!==trend.meta.timeZone) return error('TIMEZONE_MISMATCH');
    const warnings=[...new Set([...total.meta.warnings,...trend.meta.warnings])];
    const expected=new Map(plan.period.dates.map(d=>[compact(d),d]));
    let totals=null;
    if(total.rows.length===1) {
      const dimensions=total.rows[0].dimensionValues??[];
      if(!Array.isArray(dimensions)||dimensions.length!==0) return error('INVALID_REPORT');
      totals=metricValues(total.rows[0]);
      if(!totals) return error('INVALID_REPORT');
    }
    const days=new Map();
    for(const row of trend.rows) {
      if(!isObject(row)||!Array.isArray(row.dimensionValues)||row.dimensionValues.length!==1||
        !isObject(row.dimensionValues[0])) return error('INVALID_REPORT');
      const day=row.dimensionValues[0].value;
      if(typeof day!=='string'||!expected.has(day)||days.has(day)) return error('UNEXPECTED_DATE');
      const values=metricValues(row);
      if(!values) return error('INVALID_REPORT');
      days.set(day,values);
    }
    if(days.size<expected.size) warnings.push('One or more dates have no reported values.');
    // Provider limitations are surfaced, not hidden. Do not present limited
    // or suppressed values as normal figures; gaps remain unknown, never zero.
    const restricted=total.meta.warnings.length>0 || trend.meta.warnings.length>0;
    const status=restricted?'limited':!totals?'no-summary':days.size<expected.size?'partial':'complete';
    const dailyValues=plan.period.dates.map(date=>({
      date, values:restricted?null:days.get(compact(date))??null,
    }));
    return freeze({ok:true,...LOCK,status,timeZone:total.meta.timeZone,
      period:{startDate:plan.period.startDate,endDate:plan.period.endDate},publicHost:PUBLIC_HOST,
      totals:restricted?null:totals,daily:dailyValues,warnings,
      note:'Active users are distinct for the selected period; daily counts are not summed.',
    });
  } catch { return error('INVALID_REPORT'); }
}
// No dynamic HTML from the provider. Every displayed value is either a
// static label or validated number/date/timezone; escape even validated text.
function escape(text) {
  return String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}
function formatNumber(value) { return value===null||value===undefined?'Unavailable':new Intl.NumberFormat('en-US').format(value); }
export function renderSyntheticView(preset,asOf,totalReport,dailyReport) {
  const result=buildSyntheticView(preset,asOf,totalReport,dailyReport);
  if(!result.ok) return freeze({...result,html:'<section><h2>Analytics unavailable</h2><p>Demonstration only. No live analytics connection.</p></section>'});
  const rows=result.daily.map(day=>'<tr><th scope="row">'+escape(day.date)+'</th>'+METRICS.map(metric=>'<td>'+escape(formatNumber(day.values?.[metric]))+'</td>').join('')+'</tr>').join('');
  const summary=METRICS.map((metric,i)=>'<div><dt>'+METRIC_LABELS[i]+'</dt><dd>'+escape(formatNumber(result.totals?.[metric]))+'</dd></div>').join('');
  const warning=result.warnings.length?'<ul>'+result.warnings.map(message=>'<li>'+escape(message)+'</li>').join('')+'</ul>':'';
  const html='<section aria-labelledby="analytics-title"><h2 id="analytics-title">Analytics overview</h2>'+
    '<p><strong>Demonstration data — not live.</strong> No Google Analytics account connected.</p><p>Public hostname: '+PUBLIC_HOST+'</p>'+
    '<p>'+escape(result.period.startDate)+' to '+escape(result.period.endDate)+' ('+escape(result.timeZone)+')</p>'+
    warning+'<dl>'+summary+'</dl><p>'+escape(result.note)+'</p>'+
    '<table><caption>Daily activity (synthetic)</caption><thead><tr><th scope="col">Date</th>'+METRIC_LABELS.map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></section>';
  return freeze({...result,html});
}
