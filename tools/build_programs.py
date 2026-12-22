#!/usr/bin/env python3
"""Build /programs/<slug>/index.html from tools/template.html and tools/content/*.json.

Usage:
  python3 tools/build_programs.py          write the pages
  python3 tools/build_programs.py --check  exit 1 if a page on disk differs

Python standard library only. Text in the content files is plain text;
[label](url) makes a link and {book} is the page's booking link.
"""
import json
import re
import sys
from html import escape, unescape
from pathlib import Path
from string import Template
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://blasramos.com"
LINK = re.compile(r"\[([^\]]+)\]\(([^)]+)\)")

PERSON = {
    "@type": "Person",
    "@id": SITE + "/#person",
    "name": "BLAS RAMOS",
    "url": SITE + "/",
    "jobTitle": "Professional Speaker",
    "image": SITE + "/images/speaker/blas-ramos-leadership-speaker.jpg",
    "description": "Philippines-based professional speaker, innovator and transformation partner "
                   "with 20+ years of global experience across 12 industries. Founder of 8 live platforms.",
    "worksFor": {"@type": "Organization", "name": "TAVARA HOLDINGS", "url": "https://tavaraholdings.com/"},
    "sameAs": ["https://www.linkedin.com/in/johnblasramos/"],
}


def book_url(page):
    return "/?program=" + quote(page["book_value"]) + "#connect"


def rich(text, page):
    """Escape plain text and turn [label](url) into links."""
    text = text.replace("{book}", book_url(page))
    out, pos = [], 0
    for m in LINK.finditer(text):
        out.append(escape(text[pos:m.start()], quote=False))
        out.append('<a href="%s">%s</a>' % (escape(m.group(2)), escape(m.group(1), quote=False)))
        pos = m.end()
    out.append(escape(text[pos:], quote=False))
    return "".join(out)


def plain(text):
    return LINK.sub(r"\1", text)


def block(b, page):
    kind = b["type"]
    if kind == "p":
        return "      <p>%s</p>" % rich(b["text"], page)
    if kind == "photo":
        return ('      <figure class="wide-photo"><img loading="lazy" src="%s" alt="%s" width="%d" height="%d">'
                "<figcaption>%s</figcaption></figure>"
                % (escape(b["src"]), escape(b["alt"]), b["width"], b["height"], rich(b["caption"], page)))
    if kind == "list":
        items = "\n".join("        <li>%s</li>" % rich(i, page) for i in b["items"])
        return '      <ul class="ticks">\n%s\n      </ul>' % items
    if kind == "cards":
        tag = "ol" if b.get("numbered") else "ul"
        cls = "cards numbered" if b.get("numbered") else "cards"
        items = "\n".join("        <li><h3>%s</h3><p>%s</p></li>" % (rich(h, page), rich(t, page))
                          for h, t in b["items"])
        return '      <%s class="%s">\n%s\n      </%s>' % (tag, cls, items, tag)
    if kind == "table":
        head = "".join('<th scope="col">%s</th>' % rich(h, page) for h in b["head"])
        rows = []
        for row in b["rows"]:
            cells = '<th scope="row">%s</th>' % rich(row[0], page)
            cells += "".join('<td data-label="%s">%s</td>' % (escape(h), rich(c, page))
                             for h, c in zip(b["head"][1:], row[1:]))
            rows.append("          <tr>%s</tr>" % cells)
        return ('      <table class="formats">\n        <thead><tr>%s</tr></thead>\n        <tbody>\n%s\n'
                "        </tbody>\n      </table>" % (head, "\n".join(rows)))
    if kind == "quote":
        return ('      <figure class="quote"><blockquote>&ldquo;%s&rdquo;</blockquote>'
                "<figcaption>%s</figcaption></figure>" % (rich(b["text"], page), rich(b["by"], page)))
    if kind == "testimonial":
        return ('      <figure class="quote"><blockquote>&ldquo;%s <span lang="tl">%s</span>&rdquo;</blockquote>'
                '<p class="english">%s</p><figcaption><strong>%s</strong><br>%s</figcaption></figure>'
                % tuple(rich(b[k], page) for k in ("text", "text_tl", "english", "by", "role")))
    raise ValueError("unknown block type: " + kind)


def jsonld(page, url):
    graphs = [
        dict({"@context": "https://schema.org"}, **PERSON),
        {
            "@context": "https://schema.org",
            "@type": "Service",
            "@id": url + "#service",
            "name": page["name"],
            "alternateName": page["name"] + ": " + page["tagline"],
            "serviceType": page["service_type"],
            "description": page["answer"],
            "url": url,
            "provider": {"@id": PERSON["@id"]},
            "audience": {"@type": "Audience", "audienceType": page["audience"]},
        },
        {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
                {"@type": "ListItem", "position": 2, "name": page["name"], "item": url},
            ],
        },
        {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {"@type": "Question", "name": f["q"],
                 "acceptedAnswer": {"@type": "Answer", "text": plain(f["a"])}}
                for f in page["faq"]
            ],
        },
    ]
    return "\n".join('  <script type="application/ld+json">\n%s\n  </script>'
                     % json.dumps(g, ensure_ascii=False).replace("</", "<\\/") for g in graphs)


def render(page, pages, template):
    url = "%s/programs/%s/" % (SITE, page["slug"])
    e = lambda s: escape(s, quote=True)
    sections = "\n".join(
        '  <section class="band">\n    <div class="wrap">\n      <h2>%s</h2>\n%s\n    </div>\n  </section>\n'
        % (rich(s["heading"], page), "\n".join(block(b, page) for b in s["blocks"]))
        for s in page["sections"])
    faq = "\n".join('      <div class="qa"><h3>%s</h3><p>%s</p></div>'
                    % (rich(f["q"], page), rich(f["a"], page)) for f in page["faq"])
    facts = "\n".join("          <div><dt>%s</dt><dd>%s</dd></div>" % (e(k), e(v)) for k, v in page["facts"])
    others = "\n".join('        <li><a href="/programs/%s/"><strong>%s</strong><span>%s</span></a></li>'
                       % (p["slug"], e(p["name"]), e(p["topic"])) for p in pages if p is not page)
    footer = "\n".join('      <a href="/programs/%s/">%s</a>' % (p["slug"], e(p["name"])) for p in pages)
    img = page["share_image"]
    return template.substitute(
        title=e(page["title"]), description=e(page["description"]), url=url,
        og_image=SITE + img["path"], og_width=img["width"], og_height=img["height"], og_alt=e(img["alt"]),
        twitter_card=img["card"], jsonld=jsonld(page, url), book=e(book_url(page)),
        name=e(page["name"]), kicker=e(page["kicker"]), topic=e(page["topic"]), tagline=e(page["tagline"]),
        answer=rich(page["answer"], page), facts=facts, sections=sections, faq=faq, others=others,
        footer_programs=footer)


def main():
    check = "--check" in sys.argv[1:]
    template = Template((ROOT / "tools/template.html").read_text(encoding="utf-8"))
    pages = [json.loads(p.read_text(encoding="utf-8")) for p in sorted((ROOT / "tools/content").glob("*.json"))]
    pages.sort(key=lambda p: p["order"])
    home = (ROOT / "index.html").read_text(encoding="utf-8")
    select = re.search(r'<select id="contact_service".*?</select>', home, re.S)
    if not select:
        sys.exit("contact_service select not found in index.html")
    options = [unescape(v) for v in re.findall(r'<option value="([^"]*)"', select.group(0))]
    stale = []
    for page in pages:
        if page["book_value"] not in options:
            sys.exit("%s: booking option %r is not in index.html" % (page["slug"], page["book_value"]))
        html = render(page, pages, template)
        if "\u2014" in html:
            sys.exit(page["slug"] + ": em-dash found")
        out = ROOT / "programs" / page["slug"] / "index.html"
        if check:
            if not out.exists() or out.read_text(encoding="utf-8") != html:
                stale.append(str(out.relative_to(ROOT)))
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(html, encoding="utf-8")
        print("wrote", out.relative_to(ROOT))
    if stale:
        sys.exit("out of date, run python3 tools/build_programs.py: " + ", ".join(stale))


if __name__ == "__main__":
    main()
