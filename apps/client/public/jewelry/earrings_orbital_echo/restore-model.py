import gzip, shutil
from pathlib import Path
p = Path(__file__).resolve().parent
parts = ["Orbital_Echo_Earrings.3dm.gz.part001"]
archive = p / "Orbital_Echo_Earrings.3dm.gz"
with archive.open('wb') as output:
    for name in parts:
        with (p / name).open('rb') as source:
            shutil.copyfileobj(source, output)
with gzip.open(archive, 'rb') as source, (p / "Orbital_Echo_Earrings.3dm").open('wb') as output:
    shutil.copyfileobj(source, output)
print('Restored: ' + "Orbital_Echo_Earrings.3dm")
