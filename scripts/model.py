"""Repack the original Vosk download for vosk-browser, once per checkout."""
import hashlib
import tarfile
import tempfile
import urllib.request
import time
import zipfile
from pathlib import Path

models = {
    'vosk-model-small-pl-0.22': 'c4cd16498ea544f446f9e9a55cbd602b71cfe5a2b6f2b0834d81e1b6fce15f0d',
    'vosk-model-small-en-us-0.15': '30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498',
}

for name, checksum in models.items():
    output = Path('public', name + '.tar.gz')
    if output.is_file():
        continue
    print('Preparing voice commands with', name)
    with tempfile.TemporaryDirectory(dir='public') as tmp:
        archive = Path(tmp, 'model.zip')
        for attempt in range(3):
            try:
                urllib.request.urlretrieve(f'https://alphacephei.com/vosk/models/{name}.zip', archive)
                break
            except OSError:
                if attempt == 2:
                    raise
                time.sleep(2 ** attempt)
        if hashlib.sha256(archive.read_bytes()).hexdigest() != checksum:
            raise ValueError(f'Unexpected checksum for {name}')
        packed = Path(tmp, output.name)
        with zipfile.ZipFile(archive) as source, tarfile.open(packed, 'w:gz', format=tarfile.USTAR_FORMAT, compresslevel=5) as target:
            source.extractall(tmp)
            target.add(Path(tmp, name), arcname='model')
        packed.replace(output)
