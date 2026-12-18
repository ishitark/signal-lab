"""Fit a compact, inspectable model and export anonymous evaluation scores."""
import hashlib
import io
import json
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, average_precision_score
from sklearn.model_selection import train_test_split

URL = "https://archive.ics.uci.edu/static/public/228/sms+spam+collection.zip"
raw = Path(sys.argv[1]).read_bytes() if len(sys.argv) > 1 else urllib.request.urlopen(URL, timeout=90).read()
assert hashlib.sha256(raw).hexdigest() == "1587ea43e58e82b14ff1f5425c88e17f8496bfcdb67a583dbff9eefaf9963ce3"
lines = zipfile.ZipFile(io.BytesIO(raw)).read("SMSSpamCollection").decode().splitlines()
unique = {}
for line in lines:
    label, text = line.split("\t", 1)
    words = re.findall("[a-z]+|[0-9]+", text.lower())
    key = " ".join("0" if w.isdigit() else w for w in words)
    if key:
        unique.setdefault(key, int(label == "spam"))
train, test, y, truth = train_test_split(list(unique), list(unique.values()), stratify=list(unique.values()), test_size=.25, random_state=42)
vec = CountVectorizer(binary=True, min_df=3, token_pattern=r"(?u)\b\w+\b")
x = vec.fit_transform(train)
model = LogisticRegression(alpha=1/3, max_iter=1000).fit(x, y)
scores = model.predict_proba(vec.transform(test))[:, 1]
weights = dict(zip(vec.get_feature_names_out().tolist(), model.coef_[0].tolist()))
data = dict(weights=weights, bias=model.intercept_[0], cases=list(zip(scores.tolist(), truth)), train=len(train))
Path("docs/model.json").write_text(json.dumps(data, separators=(",", ":")))
print(len(train), len(test), len(weights), average_precision_score(truth,scores))
print(confusion_matrix(truth,scores >= .5))
