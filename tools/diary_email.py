"""Builds the email for one diary entry, full text included. It never sends anything.
Usage: python3 tools/diary_email.py which-dent-is-yours > entry.html   (subject goes to stderr)"""
import html, json, re, sys
from pathlib import Path
SITE, slug = "https://blasramos.com", sys.argv[1]
folder = Path(__file__).resolve().parent / "diary"
meta_file = next(f for f in sorted(folder.glob("*.json")) if json.loads(f.read_text(encoding="utf-8"))["slug"] == slug)
meta = json.loads(meta_file.read_text(encoding="utf-8"))
body = meta_file.with_suffix(".html").read_text(encoding="utf-8").split("<!-- body -->")[-1]
body = re.sub(r"<!--.*?-->|<(script|style|svg|video)\b.*?</\1>", "", body, flags=re.S)
DROP = r'\s(?:style|class|id|download|loading|decoding|fetchpriority|width|height|aria-[a-z]+)(?:="[^"]*")?(?=[\s>/])'
body = re.sub(r"<[a-z][^>]*>", lambda m: re.sub(DROP, "", m[0]), body)  # inside tags only, never in the story's words
body = re.sub(r'(href|src)="(/|#)', lambda m: f'{m[1]}="{SITE}/' + ("#" if m[2] == "#" else ""), body)
LOOK = {"p": "margin:0 0 18px;font-size:16px;line-height:1.65;color:#22303c", "a": "color:#C8102E;font-weight:bold",
        "li": "margin:0 0 8px;font-size:16px;line-height:1.6;color:#22303c", "img": "max-width:100%;height:auto;border-radius:8px",
        "h2": "margin:30px 0 14px;font-size:21px;color:#12263a", "h3": "margin:30px 0 14px;font-size:19px;color:#12263a",
        "blockquote": "margin:0 0 18px;padding-left:16px;border-left:3px solid #C8102E"}
for tag, look in LOOK.items():
    body = re.sub(rf"<{tag}(?=[\s>/])", f'<{tag} style="{look}"', body)
print("SUBJECT: " + html.unescape(meta["title"]), file=sys.stderr)
print(f'''<div style="background:#f5f3ee;padding:32px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:36px 32px">
<p style="margin:0 0 8px;font-size:13px;color:#6b7680">The Diary of BLAS RAMOS &middot; {meta["entry"]}</p>
<h1 style="margin:0 0 22px;font-size:25px;line-height:1.3;color:#12263a">{html.escape(html.unescape(meta["title"]))}</h1>
{body.strip()}
<p style="margin:26px 0 4px;font-size:16px;color:#22303c"><strong>BLAS RAMOS</strong></p>
<p style="margin:0;font-size:14px"><a href="{SITE}/diary/{slug}/" style="color:#12263a">Read it on blasramos.com</a></p>
<p style="margin:26px 0 0;padding-top:16px;border-top:1px solid #e5e2da;font-size:12px;line-height:1.5;color:#6b7680">You signed up at blasramos.com. <a href="{{{{{{RESEND_UNSUBSCRIBE_URL}}}}}}" style="color:#6b7680">Unsubscribe</a></p>
</div></div>''')
