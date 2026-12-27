import sys,json,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter
p=json.load(sys.stdin)
source=Image.open(p['source']).convert('RGB');size=(1280,720)
if source.size!=size:source=source.resize(size,Image.Resampling.LANCZOS)
if p.get('normalize'):
 source.save(p['output']);sys.exit(0)
allowed=Image.new('L',size,0);d=ImageDraw.Draw(allowed)
for poly in p['regions']:d.polygon([(round(x*size[0]),round(y*size[1])) for x,y in poly],fill=255)
for poly in p.get('protectedRegions',[]):d.polygon([(round(x*size[0]),round(y*size[1])) for x,y in poly],fill=0)
# A Gaussian of a solid mask is still ~50% opaque at its boundary. That
# produced a visible cut. Distance feathering is genuinely zero at the edge.
support=np.array(allowed)>0
distance=np.maximum(distance_transform_edt(support)-1,0)
reference=p.get('blend')=='reference'
width=3 if reference else 18
weight=np.clip(distance/width,0,1)
weight=weight*weight*(3-2*weight)
if p.get('maskOnly'):
 Image.fromarray(np.rint(weight*255).astype(np.uint8)).save(p['output']);sys.exit(0)
raw=Image.open(p['candidate']).convert('RGB')
if raw.size!=size:raise ValueError('Candidate dimensions differ from source')
a=np.asarray(source,dtype=np.float32);candidate=np.asarray(raw,dtype=np.float32)
if p.get('blend')=='exact':
 result=np.where(support[...,None],candidate,a)
elif reference:
 result=a+(candidate-a)*weight[...,None]
else:
 # Blend broad lighting/color transitions over a wider band than fine detail.
 # Keep full-strength generated detail in the interior (including the mouth).
 low_a=gaussian_filter(a,(6,6,0));low_b=gaussian_filter(candidate,(6,6,0))
 broad=np.clip(distance/32,0,1);broad=broad*broad*(3-2*broad)
 result=a+((candidate-low_b)-(a-low_a))*weight[...,None]+(low_b-low_a)*broad[...,None]
result=np.clip(np.rint(result),0,255).astype(np.uint8)
result[~support]=np.asarray(source)[~support]
final=Image.fromarray(result)
alpha=Image.fromarray(np.rint(weight*255).astype(np.uint8))
a=np.array(source);b=np.array(final);support=np.array(allowed)>0;changed=np.any(a!=b,axis=2)
assert not changed[~support].any()
output=Path(p['output']);tmp=output.with_name(output.name+'.tmp');final.save(tmp,format='PNG');tmp.replace(output)
alpha.save(str(output)+'.mask.png')
report={'source_sha256':hashlib.sha256(Path(p['source']).read_bytes()).hexdigest(),'candidate_sha256':hashlib.sha256(Path(p['candidate']).read_bytes()).hexdigest(),'changed_pixels_outside_regions':int(changed[~support].sum()),'changed_pixels_inside_regions':int(changed[support].sum()),'allowed_pixels':int(support.sum()),'width':1280,'height':720,'regions':p['regions'],'blend':p.get('blend') if p.get('blend') in ['reference','exact'] else 'distance-multiscale-v1','boundary_max_alpha':int(np.array(alpha)[support & (distance==0)].max(initial=0))}
Path(str(output)+'.verification.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print(json.dumps(report))
