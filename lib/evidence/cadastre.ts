// IGN API Carto, documentation reviewed 2026-12-02.
export type ParcelResult = { status: 'candidate'|'ambiguous'|'empty'|'unavailable'|'invalid'; features: unknown[]; url: string; retrievedAt: string; reason?: string };
export async function resolveParcel(lon: number, lat: number, request: typeof fetch = fetch): Promise<ParcelResult> {
 const url = new URL('https://apicarto.ign.fr/api/cadastre/parcelle');
 const result = (status: ParcelResult['status'], features: unknown[] = [], reason?: string): ParcelResult => ({status,features,url:url.href,retrievedAt:new Date().toISOString(),reason});
 if (!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>90) return result('invalid',[],'coordinates');
 url.searchParams.set('geom',JSON.stringify({type:'Point',coordinates:[lon,lat]}));
 url.searchParams.set('source_ign','PCI');
 url.searchParams.set('_limit','1000');
 try {
  const response = await request(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)});
  if (!response.ok) return result('unavailable',[],`HTTP ${response.status}`);
  const body = await response.json();
  if (body?.type !== 'FeatureCollection'||!Array.isArray(body.features)||!body.features.every((f: any)=>f?.type==='Feature'&&f.properties&&['Polygon','MultiPolygon'].includes(f.geometry?.type)&&Array.isArray(f.geometry.coordinates))) return result('unavailable',[],'schema');
  const n=body.features.length;
  if (n>=1000 || (typeof body.numberMatched==='number'&&body.numberMatched>n)) return result('ambiguous',body.features,'truncated');
  return result(n===0?'empty':n===1?'candidate':'ambiguous',body.features);
 } catch { return result('unavailable',[],'transport_or_decode'); }
}
