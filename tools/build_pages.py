#!/usr/bin/env python3
"""Build the program, service and Diary pages, and the sitemap.

  /programs/<slug>/  tools/template.html + tools/programs/*.json
  /services/<slug>/  tools/template.html + tools/services/*.json
  /speaker/<slug>/   tools/template.html + tools/speaker/*.json
  /diary/<slug>/     tools/template.html (header and footer) + tools/diary/*.json and *.html
  /diary/            list of all stories

Usage:
  python3 tools/build_pages.py          write the pages
  python3 tools/build_pages.py --check  exit 1 if a page on disk differs

A new Diary story = one .json and one .html in tools/diary, plus its card in index.html.
Python standard library only. Text in the JSON files is plain text;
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
    return "/#book=" + quote(page["book_value"])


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


def scripts(graphs):
    return "\n".join('  <script type="application/ld+json">\n%s\n  </script>'
                     % json.dumps(g, ensure_ascii=False).replace("</", "<\\/") for g in graphs)


def crumbs(*items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": n, "name": name, "item": item}
        for n, (name, item) in enumerate((("Home", SITE + "/"),) + items, 1)]}


def jsonld(page, url):
    return scripts([
        dict({"@context": "https://schema.org"}, **PERSON),
        {
            "@context": "https://schema.org",
            "@type": "Article",
            "@id": url + "#article",
            "headline": page["name"],
            "description": page["description"],
            "url": url,
            "author": {"@id": PERSON["@id"]},
            "dateModified": page["updated"],
        } if "service_type" not in page else {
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
        crumbs((page["name"], url)),
        {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {"@type": "Question", "name": f["q"],
                 "acceptedAnswer": {"@type": "Answer", "text": plain(f["a"])}}
                for f in page["faq"]
            ],
        },
    ])


KINDS = {
    "programs": {"parent": "Speaking", "parent_url": "/#speaking", "others_heading": "Other programs",
                 "see_all": "See all six programs"},
    "services": {"parent": "Services", "parent_url": "/#topics", "others_heading": "Other services",
                 "see_all": "See all services"},
    "speaker": {"parent": "Speaking", "parent_url": "/#speaking", "others_heading": "More for organizers",
                "see_all": "See all six programs"},
}


def render(page, kind, pages, programs, template):
    url = "%s/%s/%s/" % (SITE, kind, page["slug"])
    cta = page.get("cta", {"heading": "Book " + page["name"], "button": "Book " + page["name"],
                           "text": "Send your event date, audience size and format."})
    e = lambda s: escape(s, quote=True)
    sections = "\n".join(
        '  <section class="band">\n    <div class="wrap">\n      <h2>%s</h2>\n%s\n    </div>\n  </section>\n'
        % (rich(s["heading"], page), "\n".join(block(b, page) for b in s["blocks"]))
        for s in page["sections"])
    faq = "\n".join('      <div class="qa"><h3>%s</h3><p>%s</p></div>'
                    % (rich(f["q"], page), rich(f["a"], page)) for f in page["faq"])
    facts = "\n".join("          <div><dt>%s</dt><dd>%s</dd></div>" % (e(k), e(v)) for k, v in page["facts"])
    others = "\n".join('        <li><a href="/%s/%s/"><strong>%s</strong><span>%s</span></a></li>'
                       % (kind, p["slug"], e(p["name"]), e(p["topic"])) for p in pages if p is not page)
    footer = "\n".join('      <a href="/programs/%s/">%s</a>' % (p["slug"], e(p["name"])) for p in programs)
    img = page["share_image"]
    return template.substitute(
        title=e(page["title"]), description=e(page["description"]), url=url,
        og_image=SITE + img["path"], og_width=img["width"], og_height=img["height"], og_alt=e(img["alt"]),
        twitter_card=img["card"], jsonld=jsonld(page, url), book=e(book_url(page)),
        name=e(page["name"]), kicker=e(page["kicker"]), topic=e(page["topic"]), tagline=e(page["tagline"]),
        answer=rich(page["answer"], page), facts=facts, sections=sections, faq=faq, others=others,
        footer_programs=footer, og_type="website", extra_css="",
        cta_heading=e(cta["heading"]), cta_text=e(cta["text"]), cta_button=e(cta["button"]), **KINDS[kind])


def footer_links(programs):
    return "\n".join('      <a href="/programs/%s/">%s</a>' % (p["slug"], escape(p["name"])) for p in programs)


def shell(template, programs, main, **values):
    """A page with the site header and footer around its own <main>."""
    src = template.template
    start, end = src.index('<main id="main">'), src.index("</main>")
    values.setdefault("book", "/#connect")
    return Template(src[:start] + '<main id="main">\n$main' + src[end:]).substitute(
        main=main, footer_programs=footer_links(programs),
        extra_css='\n  <link rel="stylesheet" href="/diary/diary.css">', **values)


SIGNUP = """  <section class="band signup">
    <div class="wrap">
      <h2>Get the next entry in your inbox.</h2>
      <form id="diaryForm" action="https://api.web3forms.com/submit" method="POST">
        <input type="hidden" name="access_key" value="5b9ac742-6b07-48b2-a9c2-1c6726c777d0">
        <input type="hidden" name="subject" value="BLAS RAMOS | Diary subscriber">
        <input type="hidden" name="from_name" value="BLAS RAMOS Website">
        <label class="visually-hidden" for="diaryEmail">Your email address</label>
        <input type="email" id="diaryEmail" name="email" placeholder="your@email.com" autocomplete="email" required>
        <button type="submit">Follow the Story</button>
      </form>
      <p id="diaryMsg" role="status"></p>
      <p class="small">No spam. Just the next chapter.</p>
    </div>
  </section>
  <script src="/diary/diary.js" defer></script>
"""

DESC = "%s %s of The Diary by BLAS RAMOS, professional speaker and founder of TAVARA HOLDINGS."


def sentence(text):
    return text if text[-1] in ".?!" else text + "."


def story_page(story, stories, linked, programs, template):
    e = lambda s: escape(s, quote=True)
    url = "%s/diary/%s/" % (SITE, story["slug"])
    hero, body = (ROOT / "tools/diary" / (story["file"] + ".html")).read_text(encoding="utf-8").split("<!-- body -->\n")
    rel = linked.get(story["related"])
    book = book_url(rel) if rel else "/#connect"
    img = story["image"] or {"src": "/images/speaker/blas-ramos-leadership-speaker.jpg", "width": 800,
                             "height": 1077, "alt": "Portrait of BLAS RAMOS, professional speaker"}
    src = img["src"] if img["src"].startswith("http") else SITE + img["src"]
    desc = DESC % (sentence(story["opener"]), story["entry"])
    article = {"@context": "https://schema.org", "@type": "BlogPosting", "@id": url + "#article",
               "headline": story["title"], "description": desc, "url": url, "mainEntityOfPage": url,
               "image": src, "inLanguage": "en", "articleSection": story["theme"],
               "author": {"@id": PERSON["@id"]}, "publisher": {"@id": PERSON["@id"]}}
    label = " &middot; ".join(e(x) for x in (story["entry"], story["date"], story["theme"]) if x)
    n = stories.index(story)
    near = [(w, stories[k]) for w, k in (("Previous entry", n - 1), ("Next entry", n + 1)) if 0 <= k < len(stories)]
    nav = "\n".join('        <li><a href="/diary/%s/"><span>%s</span><strong>%s</strong></a></li>'
                    % (o["slug"], w, e(o["title"])) for w, o in near)
    if rel:
        c = rel.get("cta", {"button": "Book " + rel["name"]})
        cta = ('      <p class="tag">%s</p>\n      <h2>%s</h2>\n      <p>%s</p>\n'
               '      <p class="actions"><a class="btn btn-light" href="%s">%s</a> '
               '<a class="text-link" href="/%s/">See %s</a></p>'
               % (e(rel["kicker"]), e(rel["name"]), rich(rel["answer"], rel), e(book), e(c["button"]),
                  story["related"], e(rel["name"])))
    else:
        cta = ('      <h2>Book BLAS RAMOS to speak</h2>\n      <p>Send your event date, audience size and format.</p>\n'
               '      <p class="actions"><a class="btn btn-light" href="/#connect">Book BLAS RAMOS</a> '
               '<a class="text-link" href="/#speaking">See the programs</a></p>')
    main = """  <article class="story story-%s">
%s    <header class="story-article-header">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <a href="/diary/">The Diary</a> <span aria-hidden="true">/</span> <span aria-current="page">%s</span></nav>
      <p class="story-article-cat">%s</p>
      <h1 class="story-article-title">%s</h1>
%s      <p class="story-article-meta">BLAS RAMOS</p>
    </header>
    <div class="story-article-body">
%s    </div>
    <footer class="story-signoff"><p><strong>BLAS RAMOS</strong></p>%s</footer>
  </article>

  <section class="band closing">
    <div class="wrap">
%s
    </div>
  </section>

%s
  <section class="band others">
    <div class="wrap">
      <h2>Keep reading</h2>
      <ul class="other-list">
%s
      </ul>
      <p><a class="text-link" href="/diary/">See all entries</a></p>
    </div>
  </section>
""" % (story["slug"], hero, e(story["entry"]), label, e(story["title"]),
       "".join('      <p class="standfirst">%s</p>\n' % t for t in story["standfirst"]), body,
       "".join("<p>%s</p>" % e(t) for t in story["signoff"]), cta, SIGNUP, nav)
    return shell(template, programs, main, title=e(story["title"].rstrip(".") + " · The Diary · BLAS RAMOS"),
                 description=e(desc), url=url, og_type="article", og_image=e(src), og_width=img["width"],
                 og_height=img["height"], og_alt=e(img["alt"]), book=e(book),
                 twitter_card="summary_large_image" if img["width"] > img["height"] else "summary",
                 jsonld=scripts([dict({"@context": "https://schema.org"}, **PERSON), article,
                                 crumbs(("The Diary", SITE + "/diary/"), (story["title"], url))]))


def diary_index(stories, programs, template):
    e = lambda s: escape(s, quote=True)
    url = SITE + "/diary/"
    items = "\n".join('        <li><a href="/diary/%s/"><span class="tag">%s &middot; %s</span><strong>%s</strong>'
                      "<span>&ldquo;%s&rdquo;</span></a></li>"
                      % (s["slug"], e(s["entry"]), e(s["theme"]), e(s["title"]), e(s["opener"]))
                      for s in reversed(stories))
    main = """  <section class="hero">
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span aria-current="page">The Diary</span></nav>
      <p class="tag">Written as it happens</p>
      <h1>The Diary</h1>
      <p class="answer">The falls, the builds and the rises, in leadership, speaking and life. By BLAS RAMOS.</p>
      <p class="actions"><a class="btn" href="/#connect">Book BLAS RAMOS</a> <a class="text-link" href="#diaryForm">Get the next entry</a></p>
    </div>
  </section>
  <section class="band">
    <div class="wrap">
      <h2>All entries</h2>
      <ul class="other-list diary-list">
%s
      </ul>
    </div>
  </section>

%s""" % (items, SIGNUP)
    blog = {"@context": "https://schema.org", "@type": "Blog", "@id": url + "#blog", "name": "The Diary",
            "url": url, "author": {"@id": PERSON["@id"]},
            "blogPost": [{"@type": "BlogPosting", "@id": "%s%s/#article" % (url, s["slug"]), "headline": s["title"],
                          "url": "%s%s/" % (url, s["slug"])} for s in stories]}
    return shell(template, programs, main, title="The Diary: Leadership Stories · BLAS RAMOS",
                 description="The falls, the builds and the rises, in leadership, speaking and life. "
                             "Stories by BLAS RAMOS, professional speaker and founder of TAVARA HOLDINGS.",
                 url=url, og_type="website", og_image=SITE + "/images/speaker/blas-ramos-leadership-speaker.jpg",
                 og_width=800, og_height=1077, og_alt="Portrait of BLAS RAMOS, professional speaker",
                 twitter_card="summary",
                 jsonld=scripts([dict({"@context": "https://schema.org"}, **PERSON), blog, crumbs(("The Diary", url))]))


def load(folder):
    pages = []
    for p in sorted((ROOT / "tools" / folder).glob("*.json")):
        page = json.loads(p.read_text(encoding="utf-8"))
        page["file"] = p.stem
        pages.append(page)
    return sorted(pages, key=lambda p: p["order"])


def main():
    check = "--check" in sys.argv[1:]
    template = Template((ROOT / "tools/template.html").read_text(encoding="utf-8"))
    programs, services, stories = load("programs"), load("services"), load("diary")
    speaker = load("speaker")
    home = (ROOT / "index.html").read_text(encoding="utf-8")
    select = re.search(r'<select id="contact_service".*?</select>', home, re.S)
    if not select:
        sys.exit("contact_service select not found in index.html")
    options = [unescape(v) for v in re.findall(r'<option value="([^"]*)"', select.group(0))]
    linked, out, urls = {}, {}, []
    for kind, pages in (("programs", programs), ("services", services), ("speaker", speaker)):
        for page in pages:
            path = "%s/%s" % (kind, page["slug"])
            if page["book_value"] not in options:
                sys.exit("%s: booking option %r is not in index.html" % (path, page["book_value"]))
            linked[path] = page
            out[path + "/index.html"] = render(page, kind, pages, programs, template)
            urls.append((path + "/", page.get("updated", "2026-12-22")))
    out["diary/index.html"] = diary_index(stories, programs, template)
    urls.append(("diary/", max(s["updated"] for s in stories)))
    for story in stories:
        path = "diary/" + story["slug"]
        if story["related"] and story["related"] not in linked:
            sys.exit("%s: related page %s does not exist" % (path, story["related"]))
        out[path + "/index.html"] = story_page(story, stories, linked, programs, template)
        urls.append((path + "/", story["updated"]))
    out["privacy/index.html"] = shell(
        template, programs, (ROOT / "tools/privacy.html").read_text(encoding="utf-8"), title="Privacy · BLAS RAMOS",
        description="What blasramos.com collects, why, and who handles it.", url=SITE + "/privacy/", og_type="website",
        og_image=SITE + "/images/speaker/blas-ramos-leadership-speaker.jpg", og_width=800, og_height=1077,
        og_alt="Portrait of BLAS RAMOS, professional speaker", twitter_card="summary",
        jsonld=scripts([crumbs(("Privacy", SITE + "/privacy/"))]))
    urls.append(("privacy/", "2026-12-23"))
    for path in urls:
        if '"/%s"'  % path[0] not in home:
            sys.exit("index.html has no link to /" + path[0])
    marks = "  <!-- built by tools/build_pages.py -->\n", "  <!-- end built -->\n"
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    top, rest = sitemap.split(marks[0])
    out["sitemap.xml"] = top + marks[0] + "".join(
        "  <url><loc>%s/%s</loc><lastmod>%s</lastmod></url>\n" % (SITE, u, d) for u, d in urls
    ) + marks[1] + rest.split(marks[1])[1]
    stale = []
    for name, text in out.items():
        path = ROOT / name
        if "\u2014" in text:
            sys.exit(name + ": em-dash found")
        if path.exists() and path.read_text(encoding="utf-8") == text:
            continue
        if check:
            stale.append(name)
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
        print("wrote", name)
    if stale:
        sys.exit("out of date, run python3 tools/build_pages.py: " + ", ".join(stale))


if __name__ == "__main__":
    main()
