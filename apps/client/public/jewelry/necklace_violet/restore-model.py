import gzip, shutil
from pathlib import Path
p = Path(__file__).resolve().parent
parts = ["Necklace_VioletDream.3dm.gz.part001","Necklace_VioletDream.3dm.gz.part002","Necklace_VioletDream.3dm.gz.part003","Necklace_VioletDream.3dm.gz.part004","Necklace_VioletDream.3dm.gz.part005","Necklace_VioletDream.3dm.gz.part006"]
archive = p / "Necklace_VioletDream.3dm.gz"
with archive.open('wb') as output:
    for name in parts:
        with (p / name).open('rb') as source:
            shutil.copyfileobj(source, output)
with gzip.open(archive, 'rb') as source, (p / "Necklace_VioletDream.3dm").open('wb') as output:
    shutil.copyfileobj(source, output)
print('Restored: ' + "Necklace_VioletDream.3dm")
