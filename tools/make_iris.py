"""Writes data/iris.json: the 150 iris flowers that course 3, "How supervised and unsupervised learning work", uses everywhere.
Run: python tools/make_iris.py <iris.csv>   (the copy that comes with scikit-learn: sklearn/datasets/data/iris.csv)
Measured by Edgar Anderson, published by R. A. Fisher in 1936: "The use of multiple measurements in taxonomic problems"."""
import json, pathlib, sys

rows = [line.split(',') for line in pathlib.Path(sys.argv[1]).read_text().split('\n')[1:] if line.strip()]
flowers = [[*map(float, r[:4]), int(r[4])] for r in rows]
assert len(flowers) == 150 and all(sum(f[4] == k for f in flowers) == 50 for k in range(3))
mean = [round(sum(f[j] for f in flowers) / 150, 2) for j in range(4)]
assert mean == [5.84, 3.06, 3.76, 1.2], mean      # the published averages
out = {'columns': ['sepal length', 'sepal width', 'petal length', 'petal width', 'kind'], 'unit': 'cm',
       'kinds': ['setosa', 'versicolor', 'virginica'], 'flowers': flowers}
path = pathlib.Path(__file__).resolve().parent.parent / 'data' / 'iris.json'
path.write_text(json.dumps(out, separators=(',', ':')) + '\n', encoding='utf8')
print(path, path.stat().st_size, 'bytes')
