# -*- coding: utf-8 -*-
"""Kamstav – generátor webu. Spuštění: python3 zdroj/build.py  (přepíše stránky v kořeni repozitáře)

Texty: obsah.json · vzhled: styl.css · chování: web.js · adresa webu: konstanta B níže."""
import io, os, re, json, hashlib, base64, random, datetime, urllib.parse, sys
import segno

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, ".."))
B = "https://kamstavukazka.vercel.app"          # při přechodu na ostrou doménu změnit jen tady
PHONE, TEL, EMAIL, ICO = "+420 608 970 720", "+420608970720", "kamstav@post.cz", "01270729"
FB, IG = "https://www.facebook.com/kamstav.cz/", "https://www.instagram.com/kamstav.cz"
MAPA = "https://www.google.com/maps/search/?api=1&query=Hynkov+3%2C+783+33+P%C5%99%C3%ADkazy"
TODAY = datetime.date.today().isoformat()

D = json.load(io.open(HERE + "/obsah.json", encoding="utf-8"))
SIZES = json.load(io.open(HERE + "/rozmery.json", encoding="utf-8"))
SERVICES, DETAIL, STEPS, ABOUT = D["SERVICES"], D["SERV_DETAIL"], D["STEPS"], D["ABOUT"]
FAQ, GUIDES, GL, PHOTOS, FILTERS = D["FAQ"], D["GUIDES"], D["GUIDE_LINKS"], D["PHOTOS"], D["FILTERS"]
SV = {s["slug"]: s for s in SERVICES}
ORDER = ["obklad-podezdivka-dum", "zed-svah-les", "plot-kamenny-pristresek", "schody-terasovite", "dlazba-chodnik-zidka", "krb-obklad", "studna", "pergola-terasa", "ohniste-v-zahrade", "dlazba-kostky-dvur", "gabion-terasa", "obklad-fasada-drevo", "virivka-kamenna-terasa", "altan-posezeni", "zidka-se-schody-zahrada", "dlazba-terasa-pod-pergolou", "plot-kamenny-s-brankou", "zed-oblouk-ulice", "krb-venkovni", "schody-do-svahu", "obklad-schodiste", "terasa-bazen", "dlazba-prijezd", "ohniste-misa", "plot-brana", "studna-vnitrek", "krb-interier-vysoky", "dlazba-chodnik-oblouk", "zidka-u-terasy", "zidka-u-altanu", "obklad-roubenka", "dlazba-barevny-piskovec", "gabion-zahrada", "schody-k-terase", "zed-oblouk-dum", "dlazba-terasa-drevnik", "pergola-dum", "obklad-okno", "dlazba-svetly-kamen", "schody-sklenik", "gabion-roh", "dlazba-podel-skaly", "krb-terasa", "zidka-obklad-podezdivky", "dlazba-vjezd", "gabion-dlouhy", "obklad-sloupek", "dlazba-piskovec-chodnik", "zahrada-schody-gabiony", "dlazba-polygonalni-terasa", "terasa-drevena", "vyvysene-zahony-2", "obklad-naroz-detail", "dlazba-piskovec-u-domu", "plot-zed-vjezd", "dlazba-cesta-dum", "obklad-nika", "dlazba-pred-domem", "obklad-detail-vrstveni", "dlazba-polygonalni-detail", "obklad-textura-zlata", "dlazba-sachovnice", "obklad-textura"]
assert sorted(ORDER) == sorted(PHOTOS), set(ORDER) ^ set(PHOTOS)
WIDE = {"ohniste-v-zahrade", "plot-kamenny-s-brankou", "plot-kamenny-pristresek", "ohniste-misa", "zidka-u-terasy", "gabion-dlouhy"}

esc = lambda t: (t or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def typo(html):
    """Česká typografie: nezlomitelné mezery za jednopísmennými slovy, u čísel a před pomlčkou."""
    def t(p):
        for _ in (0, 1):
            p = re.sub(r"(?<!\w)([kKsSvVzZoOuUaAiI]) (?=\S)", "\\1\u00a0", p)
        p = re.sub(r"(?<=\d) (?=\d)", "\u00a0", p)
        p = re.sub(r"(\d) (hodin|let|fot)", "\\1\u00a0\\2", p)
        return p.replace(" –", "\u00a0–")
    parts = re.split(r"(<script.*?</script>|<style.*?</style>|<title>.*?</title>|<[^>]+>)", html, flags=re.S)
    return "".join(p if p.startswith("<") else t(p) for p in parts)


def wa(text="Dobrý den, mám zájem o nacenění kamenných prací. Posílám fotky místa:"):
    return "https://wa.me/420608970720?text=" + urllib.parse.quote(text)


def qr(url):
    q = segno.make(url, error="l")
    return q.svg_inline(scale=1, border=0, dark="#12233f", light=None, omitsize=True, svgclass=None, lineclass=None)


WA_I = ('<svg class="wai" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 4.54 0 8.23 3.69 8.23 8.23 0 4.55-3.69 8.24-8.23 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>')
TEL_I = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.5h3.6l1.7 4.4-2.1 1.5a12.4 12.4 0 0 0 6.4 6.4l1.5-2.1 4.4 1.7V19a1.9 1.9 0 0 1-2 1.9A16.6 16.6 0 0 1 3.1 5.5a1.9 1.9 0 0 1 1.9-2Z"/></svg>')
DOL = '<svg class="arr dol" viewBox="0 0 12 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 1v17M1 13l5 5 5-5"/></svg>'
I_FOTO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3.5 5h17v14h-17zM3.5 16l5-5 4 4 2.5-2.5 5.5 5M15.5 9.5h.01"/></svg>'
I_MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>'
ARR = '<svg class="arr" viewBox="0 0 20 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 6h17M13 1l5 5-5 5"/></svg>'

LOGO = io.open(HERE + "/logo.svg", encoding="utf-8").read().strip()
WORD = io.open(HERE + "/napis.svg", encoding="utf-8").read().strip()
STONES = io.open(HERE + "/kameny.svg", encoding="utf-8").read().strip()


VELKA = lambda k: [w for w in SIZES[k]["sizes"] if w <= 1600][-1]   # WebP je jen záloha, nejvyšší rozlišení má AVIF


def pic(slug, sizes, alt=None, eager=False, pos=None, cls="", par=False, msrc=None):
    """<picture> s AVIF + WebP; msrc = jiný výřez pro mobil"""
    def ss(k, e):
        return ", ".join("/foto/%s-%d.%s %dw" % (k, w, e, w) for w in SIZES[k]["sizes"] if e == "avif" or w <= 1600)
    s = SIZES[slug]
    alt = PHOTOS.get(slug, {}).get("title", "") if alt is None else alt
    mid = s["sizes"][min(1, len(s["sizes"]) - 1)]
    out = "<picture>"
    if msrc:
        out += f'<source media="(max-width:760px)" type="image/avif" srcset="{ss(msrc, "avif")}" sizes="100vw">'
        out += f'<source media="(max-width:760px)" type="image/webp" srcset="{ss(msrc, "webp")}" sizes="100vw">'
    out += f'<source type="image/avif" srcset="{ss(slug, "avif")}" sizes="{sizes}">'
    out += (f'<img src="/foto/{slug}-{mid}.webp" srcset="{ss(slug, "webp")}" sizes="{sizes}" width="{s["w"]}" height="{s["h"]}"'
            f' alt="{esc(alt)}"' + (f' style="object-position:{pos}"' if pos else "") + (f' class="{cls}"' if cls else "")
            + (" data-par" if par else "") + (' fetchpriority="high"' if eager else ' loading="lazy"') + ' decoding="async">')
    return out + "</picture>"


def shot(slug, sizes, cls="", pos=None, cap=True, eager=False, tagged=True):
    """Fotka, která se otevře ve velkém prohlížeči (bez JavaScriptu odkaz na soubor)."""
    p = PHOTOS[slug]
    big = "/foto/%s-%d.webp" % (slug, VELKA(slug))
    note = " (%s)" % p["note"] if p.get("note") else ""
    tag = next((f["label"] for f in FILTERS if f["id"] == p["tags"][0]), "")
    c = f'<figcaption><b>{esc(p["title"])}{note}</b>{f"<span>{tag}</span>" if tagged else ""}</figcaption>' if cap else ""
    return (f'<figure class="shot {cls}" data-tags="{" ".join(p["tags"])}"><a href="{big}" data-a="/foto/{slug}-{SIZES[slug]["sizes"][-1]}.avif" data-lb data-cap="{esc(p["title"])}{note}">'
            f'<span class="win">{pic(slug, sizes, pos=pos, eager=eager)}</span></a>{c}</figure>')


NAV = [("/#sluzby", "Služby"), ("/#realizace", "Realizace"), ("/#jak-pracujeme", "Jak pracujeme"), ("/#faq", "Dotazy"), ("/#kontakt", "Kontakt")]
MNAV = [("/fotogalerie/", "Fotogalerie")] + NAV


def header(path, watext):
    li = lambda N: "".join(f'<a href="{h}"' + (' aria-current="page"' if h == path else "") + f">{t}</a>" for h, t in N)
    sv = "".join(f'<a href="/{x["slug"]}/"' + (' aria-current="page"' if path == f"/{x['slug']}/" else "") + f'>{x["title"]}</a>' for x in SERVICES)
    return f'''<a class="skip" href="#obsah">Přeskočit na obsah</a>
<header class="nav" id="nav"><a class="brand" href="/" aria-label="Kamstav, úvodní stránka">{LOGO}</a>
<nav class="links" aria-label="Hlavní">{li(NAV[:4])}</nav>
<a class="nt" href="tel:{TEL}" aria-label="Zavolat {PHONE}"><span class="nz">Zavolat</span><span class="nc">{PHONE}</span></a></header>
<div class="menu" id="menu" hidden><nav class="wrap" aria-label="Celý web"><div class="m1">{li(MNAV)}</div><div class="m2"><p>Služby</p>{sv}</div></nav></div>'''


def wa_panel(watext, plain, h="Pošlete nám fotku místa"):
    return f'''<section class="wrap wa-sec" id="whatsapp"><div class="wa">
<div class="wat"><h2>{h}</h2>
<p>Nejrychlejší cesta k nacenění. Podle fotek se zorientujeme a do 24 hodin se vám ozveme. Nacenění je zdarma a nezávazné.</p>
<ul><li>jedna fotka celého místa a jedna zblízka</li><li>přibližné rozměry, stačí od oka</li><li>obec, kde by se stavělo</li></ul>
<div class="cta"><a class="btn cream" href="{watext}" target="_blank" rel="noopener">{WA_I}Otevřít WhatsApp</a><a class="lnk" href="tel:{TEL}">nebo zavolejte 608 970 720</a></div></div>
<div class="wap"><div class="msg" role="group" aria-label="Ukázka předepsané zprávy">{pic("zahony-stavba", "260px", alt="Příklad fotky místa před dokončením", pos="50% 70%")}<p>{esc(plain)}</p></div>
<p class="hint">Zpráva je předepsaná, stačí přidat fotky.</p></div>
<div class="qr"><div>{qr(watext)}</div><p>Fotky máte v telefonu? Naskenujte kód a zpráva se otevře tam.</p></div>
</div></section>'''


def contact(watext):
    return f'''<section class="wrap end" id="kontakt"><h2>Pojďme stavět</h2>
<a class="tel" href="tel:{TEL}">{PHONE}</a>
<div class="eg"><p>Volejte Jiřímu Hoškovi. Nacenění je zdarma a nezávazné. Když hovor zrovna nezvedneme, napište a do 24 hodin se ozveme.</p>
<div class="cta"><a class="btn cream" href="{watext}" target="_blank" rel="noopener">{WA_I}Napsat na WhatsApp</a><a class="lnk" href="mailto:{EMAIL}">{EMAIL}</a></div></div></section>'''


def footer(watext):
    sv = "".join(f'<li><a href="/{s["slug"]}/">{s["title"]}</a></li>' for s in SERVICES)
    gd = "".join(f'<li><a href="{g["href"]}">{g["label"].replace("Průvodce: ", "")}</a></li>' for g in GL.values())
    return f'''<footer class="foot"><div class="wrap fg">
<div><h2>Kamenné stavby Hošek</h2><address>Jiří Hošek<br><a href="{MAPA}" target="_blank" rel="noopener">Hynkov 3, 783 33 Příkazy</a><br>IČO {ICO.replace(" ", "")}</address>
<p><a href="tel:{TEL}">{PHONE}</a><br><a href="mailto:{EMAIL}">{EMAIL}</a></p></div>
<nav aria-label="Služby"><h2>Služby</h2><ul>{sv}</ul></nav>
<nav aria-label="Další stránky"><h2>Podívejte se</h2><ul><li><a href="/fotogalerie/">Fotogalerie realizací</a></li>{gd}</ul></nav>
<div><h2>Sledujte nás</h2><ul><li><a href="{FB}" target="_blank" rel="noopener">Facebook</a></li><li><a href="{IG}" target="_blank" rel="noopener">Instagram</a></li><li><a href="{watext}" target="_blank" rel="noopener">WhatsApp</a></li></ul></div>
</div><p class="wrap copy">© {TODAY[:4]} Kamenné stavby Hošek. Web navrhla <span>Grafysta</span>.</p></footer>
<div class="dock" id="dock"><a href="/fotogalerie/">{I_FOTO}Realizace</a><a class="dt" href="tel:{TEL}">{TEL_I}Zavolat</a><a href="{watext}" target="_blank" rel="noopener">{WA_I}WhatsApp</a><button class="mbtn" type="button" aria-expanded="false" aria-controls="menu">{I_MENU}<span class="mo">Menu</span><span class="mc">Zavřít</span></button></div>'''


def faq(items, name, op=True):
    out = ""
    for k, q in enumerate(items):
        link = ""
        if q.get("link"):
            g = GL[q["link"]]
            link = f' <a class="in" href="{g["href"]}">{g["label"].replace("Průvodce: ", "")}</a>'
        out += (f'<details name="{name}"' + (" open" if op and k == 0 else "") + f'><summary><h3>{esc(q["q"])}</h3></summary>'
                f'<p>{esc(q["a"])}{link}</p></details>')
    return f'<div class="faq">{out}</div>'


# ------------------------------------------------------------------ hlava, strukturovaná data
def business():
    return {"@type": ["HomeAndConstructionBusiness", "GeneralContractor"], "@id": B + "/#firma",
            "name": "Kamstav – Kamenné stavby Hošek", "alternateName": "Kamstav", "founder": {"@type": "Person", "name": "Jiří Hošek"},
            "url": B + "/", "logo": B + "/icon-512.png", "telephone": PHONE, "email": EMAIL,
            "identifier": {"@type": "PropertyValue", "propertyID": "IČO", "value": ICO},
            "image": B + "/foto/dlazba-chodnik-zidka-%d.webp" % VELKA("dlazba-chodnik-zidka"), "sameAs": [FB, IG],
            "address": {"@type": "PostalAddress", "streetAddress": "Hynkov 3", "addressLocality": "Příkazy", "postalCode": "783 33",
                        "addressRegion": "Olomoucký kraj", "addressCountry": "CZ"},
            "areaServed": [{"@type": "AdministrativeArea", "name": "Olomoucký kraj"}, {"@type": "AdministrativeArea", "name": "Morava"},
                           {"@type": "Country", "name": "Česká republika"}],
            "contactPoint": {"@type": "ContactPoint", "contactType": "sales", "telephone": PHONE, "email": EMAIL, "availableLanguage": "cs"},
            "makesOffer": [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": s["title"], "url": "%s/%s/" % (B, s["slug"])}} for s in SERVICES]}


def crumbs_ld(items):
    return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": k + 1, "name": n, "item": B + h} for k, (h, n) in enumerate(items)]}


def faq_ld(items):
    return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q["q"], "acceptedAnswer": {"@type": "Answer", "text": q["a"]}} for q in items]}


def page(path, title, desc, body, ld=(), preload="", wtext=None, article=False, noindex=False, panel=True, cls=""):
    plain = wtext or "Dobrý den, mám zájem o nacenění kamenných prací. Posílám fotky místa:"
    w = wa(plain)
    graph = [business(), {"@type": "WebSite", "@id": B + "/#web", "url": B + "/", "name": "Kamstav", "inLanguage": "cs-CZ", "publisher": {"@id": B + "/#firma"}}, *ld]
    js = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    canon = '<meta name="robots" content="noindex">' if noindex else f'<link rel="canonical" href="{B}{path}">\n<meta property="og:url" content="{B}{path}">'
    body = body.replace("@@WA@@", w).replace("@@PANEL@@", wa_panel(w, plain))
    return typo(f'''<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
{canon}
<meta name="theme-color" content="#0a1430">
<meta property="og:type" content="{"article" if article else "website"}">
<meta property="og:locale" content="cs_CZ">
<meta property="og:site_name" content="Kamstav – Kamenné stavby Hošek">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:image" content="{B}/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Kamenný chodník a schody před domem, logo Kamstav">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" as="font" type="font/woff2" href="/fonts/archivo-zaklad.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="/fonts/archivo-cz.woff2" crossorigin>
{preload}<style>{CSS}</style>
<noscript><style>.fil,.mbtn{{display:none!important}}</style></noscript>
<script src="/assets/gsap.min.js" defer></script>
<script src="/assets/ScrollTrigger.min.js" defer></script>
<script src="/assets/{JSF}" defer></script>
<script type="application/ld+json">{js}</script>
</head>
<body{f' class="{cls}"' if cls else ""}>
{header(path, w)}
<main id="obsah">{body}
{wa_panel(w, plain) if panel else ""}{contact(w)}</main>
{footer(w)}
</body>
</html>
''')


def preload(slug, sizes, msrc=None):
    ss = lambda k: ", ".join("/foto/%s-%d.avif %dw" % (k, w, w) for w in SIZES[k]["sizes"])
    if msrc:
        return (f'<link rel="preload" as="image" type="image/avif" media="(max-width:760px)" imagesrcset="{ss(msrc)}" imagesizes="100vw" fetchpriority="high">\n'
                f'<link rel="preload" as="image" type="image/avif" media="(min-width:760.1px)" imagesrcset="{ss(slug)}" imagesizes="{sizes}" fetchpriority="high">\n')
    return f'<link rel="preload" as="image" type="image/avif" imagesrcset="{ss(slug)}" imagesizes="{sizes}" fetchpriority="high">\n'


def crumb(items):
    return '<nav class="crumb" aria-label="Drobečková navigace"><ol>' + "".join(
        f'<li><a href="{h}">{n}</a></li>' if h else f'<li aria-current="page">{esc(n)}</li>' for h, n in items) + "</ol></nav>"


# ------------------------------------------------------------------ zlom: kámen s nápisem praskne a odkryje hotovou práci
def zlom(napis):
    r = random.Random(41)
    pts = [(58.0, -1.0), (54.5, 24.0), (49.0, 47.0), (50.5, 71.0), (43.0, 101.0)]
    for amp in (5.2, 3.0, 1.5, .8):
        o = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            t = r.uniform(.36, .64)
            o += [(a[0] + (b[0] - a[0]) * t + r.uniform(-amp, amp), a[1] + (b[1] - a[1]) * t + r.uniform(-amp, amp) * .35), b]
        pts = o
    off, w = [], 9.0
    for i, _ in enumerate(pts):
        w = min(24, max(3, w + r.uniform(-8, 8))); off.append(max(1.5, w + (r.uniform(-7, 7) if i % 2 else 0)))
    f = lambda v: f"{v:.2f}".rstrip("0").rstrip(".")
    line = lambda sg: ",".join(f"{f(x)}% {f(y)}%" if not sg else f"calc({f(x)}% {'-' if sg < 0 else '+'} {f(o * (1 if sg < 0 else .7))}px*var(--h)) {f(y)}%" for (x, y), o in zip(pts, off))
    half = lambda side, sg: "polygon(" + ("-5% -5%," if side == "l" else "105% -5%,") + line(sg) + (",-5% 105%)" if side == "l" else ",105% 105%)")
    def vetev(i, sm, n):
        x, y = pts[i]; d = f"M{f(x)} {f(y)}"; vx, vy = sm
        for _ in range(n):
            x += vx * r.uniform(.6, 1.4); y += vy * r.uniform(-.4, 1.7); d += f"L{f(x)} {f(y)}"
        return f'<path d="{d}"/>'
    n = len(pts); d = "M" + "L".join(f"{f(x)} {f(y)}" for x, y in pts)
    sv = lambda c, x: f'<svg{c} viewBox="0 0 100 100" preserveAspectRatio="none">{x}</svg>'
    pul = lambda side, sg, v: f'<div class="pul {side}"><i style="clip-path:{half(side, 0)}"><span>{napis}</span></i><b style="clip-path:{half(side, sg)}"><span>{napis}</span></b>{sv("", v)}</div>'
    return ('<div class="skala" aria-hidden="true">' + pul("l", -1, vetev(n // 4, (-1.7, 1.2), 7) + vetev(n * 5 // 8, (-1.4, 1.6), 6))
            + pul("p", 1, vetev(n * 2 // 5, (1.9, 1.0), 8) + vetev(n * 3 // 4, (1.3, 1.5), 5))
            + f'<b class="cely"><span>{napis}</span></b>' + sv(' class="prask"', f'<path class="s" d="{d}"/><path class="z" d="{d}"/>') + "</div>")


# ------------------------------------------------------------------ úvodní stránka
UVOD = ("Kamenná terasa s vířivkou", "Vjezd s kamenným plotem", "Zídka a schody do zahrady", "Kamenná zídka u terasy", "Obklad podezdívky a schodiště")
SHORT = {"kamenne-obklady": "Fasády, podezdívky, koupelny, bazény i krby. Kámen vybíráme a skládáme ručně.",
         "kamenne-zdivo": "Nosné i opěrné zdi a podezdívky, poctivě založené a připravené vydržet desítky let.",
         "kamenne-dlazby": "Terasy, chodníky, dvory a příjezdové cesty, včetně podkladu a odvodnění.",
         "kamenne-schody": "Do zahrady i ke vchodu, napojené na zídky a chodníky.",
         "ploty-a-zidky": "Zděné ploty i gabiony, suché zídky a kamenné sloupky s výplní.",
         "terenni-upravy": "Svahy, zpevněné plochy a vyvýšené záhony.",
         "pergoly-a-terasy": "Dřevo, které naváže na dům, bazén nebo kamennou zídku.",
         "studny-ohniste-krby": "Obezdívky studní, ohniště se sezením, krby venku i v domě."}


def uvod():
    """Pět fotek přes celou obrazovku; první je hotový obrázek, zbytek a pohyb kamery dodá kamera.js."""
    ss = lambda m, e: ", ".join(f"/foto/uvod-1-{m}{w}.{e} {w}w" for w in ((1600, 2560) if not m else (800, 1200)))
    t = "".join(f'<button type="button" aria-pressed="{"true" if k == 0 else "false"}" aria-label="{n}"><i></i></button>' for k, n in enumerate(UVOD))
    return f'''<section class="x1" id="uvod"><div class="kam"><picture><source media="(max-width:920px)" type="image/avif" srcset="{ss("m", "avif")}" sizes="100vw"><source media="(max-width:920px)" type="image/webp" srcset="{ss("m", "webp")}" sizes="100vw"><source type="image/avif" srcset="{ss("", "avif")}" sizes="100vw"><img src="/foto/uvod-1-1600.webp" srcset="{ss("", "webp")}" sizes="100vw" width="2560" height="1600" alt="{UVOD[0]}" fetchpriority="high" decoding="async"></picture></div>
<div class="wrap xb"><h1>Stavíme z kamene, který vydrží</h1><div><p>Kamenné zdivo, obklady, schody a dlažby. Olomoucký kraj, Morava i celá republika. Nacenění je zdarma a do 24 hodin se ozveme.</p>
<div class="cta"><a class="btn cream" href="#realizace">Prohlédnout práce{DOL}</a><a class="btn line" href="tel:{TEL}">{TEL_I}Zavolat</a></div></div>
<div class="xn"><p class="xc">{UVOD[0]}</p><div class="xt" role="group" aria-label="Fotky v úvodu">{t}</div><button type="button" class="xz" aria-pressed="false" aria-label="Zastavit střídání fotek"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path class="p1" d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z"/><path class="p2" d="M4.5 2.2 13 8l-8.500 5.800z"/></svg></button></div></div></section>'''


def home():
    cnt = {f["id"]: sum(f["id"] in p["tags"] for p in PHOTOS.values()) for f in FILTERS}
    chips = "".join(f'<li><a href="/fotogalerie/#{f["id"]}">{f["label"]} <span>{cnt[f["id"]]}</span></a></li>' for f in FILTERS if f["id"] != "vse")
    pas = "".join(f'<figure class="{"" if k % 2 else "niz"}" style="--w:{w}">{pic(f, f"(max-width:760px) 78vw, {w}vw", pos=o)}<figcaption>{PHOTOS[f]["title"]}</figcaption></figure>'
                  for k, (f, w, o) in enumerate((("zed-oblouk-ulice", 34, "50% 70%"), ("dlazba-terasa-pod-pergolou", 40, "50% 60%"), ("plot-brana", 28, None), ("gabion-zahrada", 40, "50% 60%"), ("krb-venkovni", 30, "50% 55%"), ("ohniste-misa", 42, "50% 60%"))))
    # tři sloupce jako v předchozím návrhu, každá služba má skutečnou ukázku
    kde = (("kamenne-zdivo", "studny-ohniste-krby", "terenni-upravy"), ("kamenne-obklady", "ploty-a-zidky"), ("kamenne-dlazby", "kamenne-schody", "pergoly-a-terasy"))
    vys = {"kamenne-zdivo": "n", "kamenne-obklady": "v", "kamenne-dlazby": "v", "ploty-a-zidky": "v", "kamenne-schody": "n", "studny-ohniste-krby": "v", "pergoly-a-terasy": "n", "terenni-upravy": "n"}
    por = ["kamenne-zdivo", "kamenne-obklady", "kamenne-dlazby", "kamenne-schody", "ploty-a-zidky", "pergoly-a-terasy", "studny-ohniste-krby", "terenni-upravy"]
    jine = f'<div class="jn"><h3>Plánujete něco jiného?</h3><p>Pošlete fotku místa, poradíme a naceníme zdarma.</p><a class="btn line" href="@@WA@@" target="_blank" rel="noopener">{WA_I}Poslat fotku</a></div>'
    sl = "".join('<div class="ss">' + "".join(f'<a class="sl {vys[k]}" href="/{k}/" style="order:{por.index(k)}"><span class="win">{pic(SHOTS[k][0], "(max-width:760px) calc(100vw - 40px), (max-width:1100px) 46vw, 420px", alt="", pos=SHOTS[k][1])}</span><h3>{SV[k]["title"]}{ARR}</h3><p>{SHORT[k]}</p></a>' for k in c) + (jine if "kamenne-obklady" in c else "") + "</div>" for c in kde)
    m = "(max-width:760px) calc(100vw - 40px), 690px"
    work = "".join('<div class="ws">' + "".join(shot(k, m, c, o) for k, c, o in col) + "</div>" for col in (
        (("obklad-podezdivka-dum", "", "50% 80%"), ("altan-posezeni", "", "50% 45%"), ("dlazba-kostky-dvur", "", "50% 60%"), ("krb-obklad", "", "50% 64%")),
        (("zed-svah-les", "", "50% 40%"), ("terasa-bazen", "", "50% 55%"), ("schody-do-svahu", "", "50% 60%"), ("studna-vnitrek", "", "50% 50%"))))
    steps = "".join(f'<li><h3>{esc(x["title"])}</h3><p>{esc(x["text"])}</p></li>' for x in STEPS)
    veta = " ".join(f"<span>{w}</span>" for w in "Ke každému projektu přistupujeme individuálně, s důrazem na detail, kvalitu a spokojenost zákazníka.".replace("s důrazem", "s\u00a0důrazem").replace("a spokojenost", "a\u00a0spokojenost").split(" "))
    body = f'''
{uvod()}
<section class="wrap vyz c" aria-label="Jak pracujeme">{STONES}<p class="ve">{veta}</p><p class="po"><b>Jiří Hošek</b><br>Kamenné stavby Hošek, Hynkov u Olomouce</p></section>
<section class="pas" aria-label="Ukázky prací"><div class="pt">{pas}</div></section>

<section class="wrap sec" id="sluzby"><div class="hd c"><h2>Co pro vás postavíme</h2><p>Kamenické práce na míru, od jedné zídky po kompletní úpravu okolí domu.</p></div>
<div class="sls">{sl}</div></section>

<section class="wrap sec" id="realizace"><div class="hd c"><h2>Naše realizace</h2><p>Zahrady, domy i interiéry. Každou fotku si můžete zvětšit.</p></div>
<div class="wrk">{work}</div>
<div class="more"><a class="btn cream" href="/fotogalerie/">Prohlédnout všech {len(PHOTOS)} fotek{ARR}</a><ul class="chips" aria-label="Realizace podle druhu práce">{chips}</ul></div></section>

<section class="zl" id="kamen" aria-labelledby="kamen-h"><div class="zs"><div class="win zf">{pic("ohniste-v-zahrade", "(max-width:760px) 150vw, 100vw", alt="Kamenné ohniště a zpevněná plocha v zahradě", pos="50% 80%")}
<div class="zt"><h2 id="kamen-h">Kámen, který vydrží.</h2><p>Odolný, trvanlivý a bezúdržbový. Venku i uvnitř, na desítky let.</p></div>{zlom("Kámen, který vydrží.")}</div></div></section>

<section class="wrap sec" id="jak-pracujeme"><h2 class="hd c">Od první fotky po hotovou stavbu</h2>
<ol class="steps">{steps}</ol>
<div class="who"><div class="win wp">{pic("obklad-naroz-detail", "(max-width:920px) calc(100vw - 40px), 600px", alt="Nároží obkladu ručně skládané z kamene", pos="50% 50%")}</div>
<div class="wt"><h3>Kamenné stavby Hošek</h3><p>{esc(ABOUT["text"])}</p><p>Máme osvědčení na provádění staveb, jejich změn a odstraňování.</p></div></div></section>
@@PANEL@@
<section class="nar sec" id="faq"><div class="hd c"><h2>Na co se často ptáte</h2><p>Nenašli jste odpověď? <a class="in" href="@@WA@@" target="_blank" rel="noopener">Napište nám na WhatsApp</a>.</p></div>{faq(FAQ, "dotazy")}</section>'''
    return page("/", "Kamenné zdivo, obklady, dlažby a schody | Kamstav Olomoucko",
                "Stavíme kamenné zídky, obklady, dlažby a schody z přírodního kamene. Olomoucký kraj, Morava i celá ČR. Prohlédněte si práce, nacenění je zdarma.",
                body, ld=[faq_ld(FAQ)], panel=False, cls="home",
                preload="".join(f'<link rel="preload" as="image" type="image/avif" media="{q}" imagesrcset="{", ".join(f"/foto/uvod-1-{z}{w}.avif {w}w" for w in ws)}" imagesizes="100vw" fetchpriority="high">\n' for q, z, ws in (("(max-width:920px)", "m", (800, 1200)), ("(min-width:921px)", "", (1600, 2560)))))


# ------------------------------------------------------------------ služby
SHOTS = {
    "kamenne-zdivo": ("zed-oblouk-dum", "50% 45%", ["zed-svah-les", "zed-oblouk-ulice", "zidka-u-terasy", "zidka-obklad-podezdivky", "zidka-u-altanu", "virivka-kamenna-terasa", "gabion-roh"]),
    "kamenne-obklady": ("obklad-fasada-drevo", "40% 60%", ["obklad-podezdivka-dum", "obklad-roubenka", "krb-obklad", "obklad-okno", "krb-interier-vysoky", "obklad-schodiste", "obklad-sloupek", "obklad-nika", "obklad-detail-vrstveni"]),
    "kamenne-dlazby": ("dlazba-chodnik-zidka", "50% 62%", ["dlazba-kostky-dvur", "dlazba-terasa-pod-pergolou", "dlazba-prijezd", "dlazba-chodnik-oblouk", "dlazba-barevny-piskovec", "dlazba-svetly-kamen", "dlazba-podel-skaly", "dlazba-vjezd", "dlazba-piskovec-chodnik", "dlazba-terasa-drevnik", "dlazba-cesta-dum", "dlazba-piskovec-u-domu"]),
    "kamenne-schody": ("schody-terasovite", "50% 40%", ["schody-do-svahu", "schody-k-terase", "schody-sklenik", "zidka-se-schody-zahrada", "virivka-kamenna-terasa", "zahrada-schody-gabiony"]),
    "ploty-a-zidky": ("plot-kamenny-pristresek", "28% 50%", ["plot-kamenny-s-brankou", "plot-brana", "gabion-terasa", "gabion-zahrada", "plot-zed-vjezd", "gabion-dlouhy", "gabion-roh"]),
    "terenni-upravy": ("zahrada-schody-gabiony", "50% 60%", ["ohniste-v-zahrade", "virivka-kamenna-terasa", "vyvysene-zahony-2", "zidka-u-terasy", "zidka-se-schody-zahrada", "gabion-zahrada"]),
    "pergoly-a-terasy": ("pergola-terasa", "50% 50%", ["terasa-bazen", "altan-posezeni", "pergola-dum", "zidka-u-altanu", "terasa-drevena", "krb-venkovni", "zidka-u-terasy"]),
    "studny-ohniste-krby": ("studna", "50% 60%", ["studna-vnitrek", "ohniste-misa", "krb-venkovni", "krb-obklad", "ohniste-v-zahrade", "krb-interier-vysoky", "krb-terasa"]),
}
GEN = {"kamenne-zdivo": "kamenného zdiva", "kamenne-obklady": "kamenného obkladu", "kamenne-dlazby": "kamenné dlažby",
       "kamenne-schody": "kamenných schodů", "ploty-a-zidky": "kamenného plotu nebo zídky", "terenni-upravy": "terénních úprav", "pergoly-a-terasy": "pergoly nebo terasy", "studny-ohniste-krby": "studny, ohniště nebo krbu"}


def service(s):
    k, d = s["slug"], DETAIL[s["slug"]]
    hero, pos, shots = SHOTS[k]
    path = "/%s/" % k
    h1 = " ".join(d["h1"])
    hs = "(max-width:760px) calc(100vw - 40px), 560px"
    tiles = "".join(shot(p, "(max-width:760px) calc(50vw - 26px), " + ("820px" if p in WIDE else "400px"), "wide" if p in WIDE else "", tagged=False) for p in shots)
    pts = "".join(f'<li><h3>{esc(p["t"])}</h3><p>{esc(p["d"])}</p></li>' for p in d["points"])
    oth = "".join(f'<li><a href="/{o["slug"]}/"><h3>{o["title"]}</h3><span>{esc(o["tags"]).replace(" · ", ", ")}</span>{ARR}</a></li>' for o in SERVICES if o is not s)
    body = f'''
<div class="wrap sub">{crumb([("/", "Úvod"), ("/#sluzby", "Služby"), (None, h1)])}
<div class="split"><div><h1>{esc(h1)}</h1><p class="ld">{esc(d["lead"])}</p>
<div class="cta"><a class="btn cream" href="#ukazky">Prohlédnout ukázky{ARR}</a><a class="btn line" href="tel:{TEL}">{TEL_I}<span>Zavolat<span class="num"> 608 970 720</span></span></a></div>
<p class="sm">Nacenění je zdarma. Stačí <a class="in" href="@@WA@@" target="_blank" rel="noopener">poslat fotku na WhatsApp</a>.</p></div>
<div class="win hw" style="view-transition-name:foto">{pic(hero, hs, eager=True, pos=pos)}</div></div></div>
<section class="wrap sec" id="ukazky"><div class="hd row"><h2>Ukázky z našich realizací</h2><a class="lnk" href="/fotogalerie/">Celá fotogalerie</a></div><div class="grid">{tiles}</div></section>
<section class="wrap sec"><div class="hd"><h2>Co všechno zvládneme</h2></div><ul class="pts">{pts}</ul></section>
@@PANEL@@
<section class="wrap sec dv"><div class="dh"><h2>Časté dotazy</h2><p>Zajímá vás něco jiného? <a class="in" href="@@WA@@" target="_blank" rel="noopener">Napište nám na WhatsApp</a>.</p></div>{faq(d["faq"], "dotazy")}</section>
<section class="wrap sec"><div class="hd"><h2>Další služby</h2></div><ul class="oth">{oth}</ul></section>'''
    ld = [crumbs_ld([("/", "Úvod"), ("/#sluzby", "Služby"), (path, s["title"])]), faq_ld(d["faq"]),
          {"@type": "Service", "@id": B + path + "#sluzba", "name": s["title"], "serviceType": s["title"], "description": d["lead"], "url": B + path,
           "provider": {"@id": B + "/#firma"}, "areaServed": [{"@type": "AdministrativeArea", "name": "Olomoucký kraj"}, {"@type": "Country", "name": "Česká republika"}],
           "image": "%s/foto/%s-%d.webp" % (B, hero, VELKA(hero))}]
    return page(path, d["metaTitle"], d["metaDesc"], body, ld=ld, preload=preload(hero, hs), panel=False,
                wtext="Dobrý den, mám zájem o nacenění %s. Posílám fotky místa:" % GEN[k])


# ------------------------------------------------------------------ galerie
def gallery():
    cnt = {f["id"]: len(PHOTOS) if f["id"] == "vse" else sum(f["id"] in p["tags"] for p in PHOTOS.values()) for f in FILTERS}
    fl = "".join(f'<button type="button" data-f="{f["id"]}" aria-pressed="{"true" if f["id"] == "vse" else "false"}">{f["label"]} <span>{cnt[f["id"]]}</span></button>' for f in FILTERS)
    tiles = "".join(shot(p, "(max-width:760px) calc(50vw - 26px), " + ("820px" if p in WIDE else "400px"), "wide" if p in WIDE else "", eager=k < 2) for k, p in enumerate(ORDER))
    body = f'''
<div class="wrap sub">{crumb([("/", "Úvod"), (None, "Realizace")])}<div class="gh"><h1>Naše realizace</h1>
<p class="ld">Zdi, obklady, dlažby, ploty, schody, studny, krby i terasy. Fotku si můžete zvětšit, a když se vám něco líbí, rovnou nám o tom napsat.</p></div>
<div class="fil" role="group" aria-label="Vyberte druh práce">{fl}</div><p class="vh" id="stav" role="status"></p>
<h2 class="vh">Fotografie realizací</h2><div class="grid gal" id="galerie">{tiles}</div></div>'''
    ld = [crumbs_ld([("/", "Úvod"), ("/fotogalerie/", "Realizace")]),
          {"@type": ["CollectionPage", "ImageGallery"], "@id": B + "/fotogalerie/#galerie", "name": "Realizace Kamstav", "url": B + "/fotogalerie/", "isPartOf": {"@id": B + "/#web"},
           "image": [{"@type": "ImageObject", "contentUrl": "%s/foto/%s-%d.webp" % (B, p, VELKA(p)), "name": PHOTOS[p]["title"], "caption": PHOTOS[p]["title"],
                      "creditText": "Kamstav", "creator": {"@id": B + "/#firma"}, "copyrightNotice": "Kamenné stavby Hošek"} for p in ORDER]}]
    return page("/fotogalerie/", "Realizace: obklady, dlažby, zídky a schody z kamene | Kamstav",
                "Fotky prací: kamenné zdi, obklady fasád a krbů, dlažby, ploty a gabiony, schody, studny, ohniště a terasy. Kamstav, Hynkov u Olomouce.",
                body, ld=ld, preload=preload(ORDER[0], "(max-width:760px) calc(50vw - 26px), 400px"))


# ------------------------------------------------------------------ průvodci
def guide(g):
    path = "/pruvodce/%s/" % g["slug"]
    out = ""
    for s in g["sections"]:
        x = "".join(f"<p>{esc(p)}</p>" for p in s.get("p", []))
        if s.get("list"):
            x += "<ul>" + "".join(f"<li>{esc(i)}</li>" for i in s["list"]) + "</ul>"
        if s.get("defs"):
            x += "<dl>" + "".join(f"<div><dt>{esc(a)}</dt><dd>{esc(b)}</dd></div>" for a, b in s["defs"]) + "</dl>"
        if s.get("table"):
            h, *rows = s["table"]
            x += ('<section class="tb" tabindex="0" aria-label="Srovnávací tabulka"><table><thead><tr><td></td>' + "".join(f'<th scope="col">{esc(c)}</th>' for c in h[1:]) + "</tr></thead><tbody>"
                  + "".join(f'<tr><th scope="row">{esc(r[0])}</th>' + "".join(f"<td>{esc(c)}</td>" for c in r[1:]) + "</tr>" for r in rows) + "</tbody></table></section>")
        assert x, s["h"]
        out += f"<section><h2>{esc(s['h'])}</h2>{x}</section>"
    s = SV[g["service"]]
    o = next(x for x in GUIDES if x is not g)
    hs = "(max-width:760px) calc(100vw - 40px), 400px"
    body = f'''
<div class="wrap sub">{crumb([("/", "Úvod"), (None, g["title"])])}
<div class="gt"><h1>{esc(" ".join(g["h1"]))}</h1><p class="ld"><b>Krátká odpověď.</b> {esc(g["answer"])}</p></div></div>
<div class="wrap"><article class="art"><div class="am">{out}</div>
<aside><div class="win">{pic(g["hero"], hs, pos="50% 60%")}</div><h2>Postavíme to za vás</h2><p>Nevíte si rady s výběrem? Pošlete fotku místa, poradíme a naceníme zdarma.</p>
<div class="cta"><a class="btn cream" href="@@WA@@" target="_blank" rel="noopener">{WA_I}Poslat fotku</a></div>
<ul class="al"><li><a class="lnk" href="/{s["slug"]}/">{s["title"]}</a></li><li><a class="lnk" href="/pruvodce/{o["slug"]}/">{esc(o["title"])}</a></li></ul></aside></article></div>'''
    ld = [crumbs_ld([("/", "Úvod"), (path, g["title"])]),
          {"@type": "Article", "headline": g["title"], "description": g["metaDesc"], "abstract": g["answer"], "inLanguage": "cs-CZ", "author": {"@id": B + "/#firma"},
           "publisher": {"@id": B + "/#firma"}, "datePublished": "2026-11-03", "dateModified": TODAY, "mainEntityOfPage": B + path,
           "image": "%s/foto/%s-%d.webp" % (B, g["hero"], VELKA(g["hero"]))}]
    return page(path, g["metaTitle"], g["metaDesc"], body, ld=ld, article=True)


def e404():
    return page("/404.html", "Stránka nenalezena | Kamstav", "Tahle stránka neexistuje nebo se přesunula. Prohlédněte si naše realizace nebo zavolejte.",
                f'''<div class="wrap sub e4 c"><h1>Tady kámen chybí.</h1><p class="ld">Stránka neexistuje, nebo se přesunula. Podívejte se na naše práce, nebo rovnou zavolejte.</p>
<div class="cta mid"><a class="btn cream" href="/fotogalerie/">Prohlédnout práce{ARR}</a><a class="lnk" href="/">Úvodní stránka</a></div></div>''', noindex=True, panel=False)


# ------------------------------------------------------------------ zápis
def write(p, s):
    f = os.path.join(ROOT, p); os.makedirs(os.path.dirname(f), exist_ok=True)
    io.open(f, "w", encoding="utf-8", newline="\n").write(s)


def asset(name, ext, sub=None):
    s = io.open(f"{HERE}/{name}.{ext}", encoding="utf-8").read()
    for k, v in (sub or {}).items(): s = s.replace(k, v)
    if ext == "css":
        s = re.sub(r"/\*.*?\*/", "", s, flags=re.S); s = re.sub(r"\s*\n\s*", "", s); s = re.sub(r"\s*([{};,>])\s*", r"\1", s)
    if ext == "css": return s
    fn = "%s.%s.%s" % (name, hashlib.sha256(s.encode()).hexdigest()[:8], ext)
    os.makedirs(ROOT + "/assets", exist_ok=True)
    for f in os.listdir(ROOT + "/assets"):
        if re.fullmatch(name + r"\.[0-9a-f]{8}\." + ext, f): os.remove(ROOT + "/assets/" + f)
    write("assets/" + fn, s)
    return fn


CSS, JSF = asset("styl", "css"), asset("web", "js", {"@@SLUNCE@@": asset("slunce", "js"), "@@KAMERA@@": asset("kamera", "js")})
for _f in ("vercel.json", ".htaccess"):   # žádný skript v HTML, CSP povoluje jen soubory z webu
    _s = io.open(f"{ROOT}/{_f}", encoding="utf-8").read()
    io.open(f"{ROOT}/{_f}", "w", encoding="utf-8", newline="\n").write(re.sub(r"script-src 'self'(?: 'sha256-[^']+')?", "script-src 'self'", _s))
PAGES = [("/", home())] + [("/%s/" % s["slug"], service(s)) for s in SERVICES] + [("/fotogalerie/", gallery())] + [("/pruvodce/%s/" % g["slug"], guide(g)) for g in GUIDES]
for p, h in PAGES: write(p.strip("/") + "/index.html" if p != "/" else "index.html", h)
write("404.html", e404())
imgs = "".join(f"<image:image><image:loc>{B}/foto/{p}-{VELKA(p)}.webp</image:loc></image:image>" for p in ORDER)
write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
      + "\n".join(f"<url><loc>{B}{p}</loc><lastmod>{TODAY}</lastmod>{imgs if p == '/fotogalerie/' else ''}</url>" for p, _ in PAGES) + "\n</urlset>\n")
write("robots.txt", "User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n" % B)
write("site.webmanifest", json.dumps({"name": "Kamstav – Kamenné stavby Hošek", "short_name": "Kamstav", "start_url": "/", "display": "browser", "background_color": "#0a1430", "theme_color": "#0a1430", "lang": "cs",
      "icons": [{"src": "/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"}]}, ensure_ascii=False, indent=1) + "\n")
L = ["# Kamstav – Kamenné stavby Hošek", "", "> Kamenické a stavební práce z přírodního kamene: zdivo, obklady, dlažby, schody, ploty, zídky a terénní úpravy.",
     f"> Jiří Hošek, Hynkov 3, 783 33 Příkazy (u Olomouce), IČO {ICO}. Telefon a WhatsApp {PHONE}, e-mail {EMAIL}.",
     "> Působnost: nejčastěji Olomoucký kraj, dále Morava a celá Česká republika. Nacenění zdarma a nezávazné, odpověď do 24 hodin.", "", "## Služby"]
L += [f"- [{s['title']}]({B}/{s['slug']}/): {s['text']}" for s in SERVICES]
L += ["", "## Realizace a průvodci", f"- [Realizace]({B}/fotogalerie/): {len(PHOTOS)} fotografií prací"] + [f"- [{g['title']}]({B}/pruvodce/{g['slug']}/): {g['answer']}" for g in GUIDES]
L += ["", "## Jak probíhá spolupráce"] + [f"{k + 1}. {s['title']}: {s['text']}" for k, s in enumerate(STEPS)] + ["", "## Časté dotazy"]
for q in FAQ: L += [f"### {q['q']}", q["a"], ""]
write("llms.txt", "\n".join(L).rstrip() + "\n")
print("stránek:", len(PAGES) + 1, JSF)
