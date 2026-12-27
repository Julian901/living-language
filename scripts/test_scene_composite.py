"""Regression for the visible boundary cut, independent of GPU/model output."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import numpy as np
from PIL import Image

script = Path(__file__).with_name('composite_scene.py')
with tempfile.TemporaryDirectory(prefix='living-language-blend-') as tmp:
    root = Path(tmp)
    source = np.full((720, 1280, 3), 40, dtype=np.uint8)
    candidate = np.full_like(source, 220)
    Image.fromarray(source).save(root/'source.png')
    Image.fromarray(candidate).save(root/'candidate.png')
    payload = dict(source=str(root/'source.png'), candidate=str(root/'candidate.png'),
                   output=str(root/'output.png'), regions=[[[.25,.25],[.75,.25],[.75,.75],[.25,.75]]])
    subprocess.run([sys.executable, str(script)], input=json.dumps(payload), text=True, check=True, capture_output=True)
    final = np.array(Image.open(root/'output.png'))
    mask = np.array(Image.open(root/'output.png.mask.png'))
    # The old Gaussian-multiply had ~50% opacity exactly on this contour.
    assert mask[180,640] == 0
    assert mask[181,640] < 4
    assert mask[220,640] == 255
    assert np.array_equal(final[180,640], source[180,640])
    assert np.array_equal(final[360,640], candidate[360,640])
    assert np.array_equal(final[:180], source[:180])
    # No artificial 90-level jump at the boundary, including low-frequency color.
    assert np.abs(np.diff(final[170:225,640,0].astype(int))).max() < 12
    report=json.loads((root/'output.png.verification.json').read_text(encoding='utf-8'))
    assert report['changed_pixels_outside_regions'] == 0
    assert report['boundary_max_alpha'] == 0
    print('PASS: zero edge opacity, smooth transition, unchanged exterior, preserved interior')

    # Reusing a pose copies its original pixels, without blending drift. A
    # persistent object overlapping that pose is protected from the old donor.
    payload['blend']='exact'
    payload['protectedRegions']=[[[.4,.3],[.6,.3],[.6,.6],[.4,.6]]]
    subprocess.run([sys.executable,str(script)],input=json.dumps(payload),text=True,check=True,capture_output=True)
    reused=np.array(Image.open(root/'output.png'))
    assert np.array_equal(reused[250,450],candidate[250,450])
    assert np.array_equal(reused[300,640],source[300,640])
    assert np.array_equal(reused[:180],source[:180])
    print('PASS: exact state reuse with overlapping persistent object protected')
