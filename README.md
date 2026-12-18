# Signal Lab

[Launch the interactive classifier](https://ishitark.github.io/signal-lab/)

Type an SMS, remove a high-impact word, then move the threshold to see how many legitimate messages would be flagged. Inference runs entirely in JavaScript. The browser downloads model weights and anonymous test scores. It sends no message text to a server.

## Method

The [UCI SMS Spam Collection](https://archive.ics.uci.edu/dataset/228/sms+spam+collection) by Almeida and Hidalgo contains historical English SMS messages. Text is lowercased, numbers are collapsed and duplicate normalized messages are removed before a stratified split. A binary bag-of-words vocabulary fitted to 3,821 training messages feeds a logistic regression model. Each highlighted coefficient contributes once to the log odds. The six largest absolute contributions are shown. Unknown words have no effect.

## Held-out evaluation

At the default 0.50 threshold, 136 of 149 spam messages were caught and 3 of 1,125 legitimate messages triggered a false alarm. Precision was **97.8%**, recall **91.3%**, and average precision **0.968**. A majority-only classifier would have 88.3% accuracy while catching zero spam.

The slider explores the same 1,274 examples, so use a fresh evaluation set before deploying a tuned cutoff. Similar templates may occur on both sides of the split. Scores are uncalibrated and can be misleading on unfamiliar languages or recent scams.

## Reproduce

With Python 3.14, run these commands from the repository root.

```sh
python -m pip install -r requirements.txt
python train.py
python -m http.server 8000 -d docs
```

Open http://localhost:8000. Training checks the archive digest before processing. Pass a local copy of the UCI ZIP file as the first argument for offline training.
