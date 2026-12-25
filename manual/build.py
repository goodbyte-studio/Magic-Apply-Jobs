"""Build one file://-ready offline worksheet from local source only."""
from pathlib import Path
import hashlib
import base64
import sys

root = Path(__file__).resolve().parent
script = (root/"worksheet.js").read_text(encoding="utf-8")
style = (root/"style.css").read_text(encoding="utf-8")
def digest(text):
    return base64.b64encode(hashlib.sha256(text.encode()).digest()).decode()
output = (root/"template.html").read_text(encoding="utf-8")
for key,value in (("script_hash", digest(script)),("style_hash",digest(style)),("script",script),("style",style)):
    output=output.replace("{{"+key+"}}",value)
file=root/"index.html"
if "--check" in sys.argv:
    if not file.exists() or file.read_text(encoding="utf-8") != output:
        raise SystemExit("Generated worksheet is stale")
else:
    file.write_text(output, encoding="utf-8", newline="\n")
