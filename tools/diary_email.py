"""Builds the email for one diary entry from its live page file. It never sends anything.
Usage: python3 tools/diary_email.py which-dent-is-yours > entry.html   (subject goes to stderr)"""
import html, re, sys
from pathlib import Path
slug = sys.argv[1]
s = (Path(__file__).resolve().parents[1] / "diary" / slug / "index.html").read_text(encoding="utf-8")
meta = lambda p: html.unescape(re.search(r'<meta property="og:%s" content="([^"]*)"' % p, s).group(1))
title, text = meta("title").split(" · ")[0], meta("description")
url = f"https://blasramos.com/diary/{slug}/"
e = html.escape
print(f"SUBJECT: {title}", file=sys.stderr)
print(f'''<div style="background:#f5f3ee;padding:32px 12px;font-family:Arial,Helvetica,sans-serif"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:36px 32px">
<p style="margin:0 0 8px;font-size:13px;color:#6b7680">The Diary of BLAS RAMOS</p>
<h1 style="margin:0 0 18px;font-size:24px;line-height:1.3;color:#12263a">{e(title)}</h1>
<p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#22303c">{e(text)}</p>
<p style="margin:0 0 26px"><a href="{url}" style="display:inline-block;background:#12263a;color:#fff;text-decoration:none;padding:13px 24px;border-radius:8px;font-size:15px">Read the entry</a></p>
<p style="margin:26px 0 0;padding-top:16px;border-top:1px solid #e5e2da;font-size:12px;line-height:1.5;color:#6b7680">You signed up at blasramos.com. <a href="{{{{{{RESEND_UNSUBSCRIBE_URL}}}}}}" style="color:#6b7680">Unsubscribe</a></p>
</div></div>''')
