from argparse import ArgumentParser
from base64 import b64encode
from hashlib import sha256
from html import escape
from pathlib import Path
import json
import re
from tempfile import NamedTemporaryFile

from atlas_data import AtlasError, atlas_script, load_atlas


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "src" if (ROOT / "src").is_dir() else ROOT
STATIC = ROOT / "public"
BRANDING = ROOT / "branding"
ORIGIN = "https://workpay.dexmage.com"
HEAD_MARKER = "  <!-- BUILD_PAGE_META -->"
DATA_MARKER = "  <!-- BUILD_ATLAS_DATA -->"
ATLAS = ROOT / "data" / "atlas.json"
THEME = "#f5f7fa"
OFFLINE = (
    ROOT / "work-hours-explorer.html"
    if SOURCE != ROOT
    else ROOT.parent / "work-hours-explorer.html"
)
LEGACY_ASSETS = ("app.css", "chart.js", "copy.js", "data.js", "main.js")
ICONS = ("favicon.ico", "favicon.svg", "favicon-32.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png",
         "maskable-192.png", "maskable-512.png")
LOCALES = {
    "en": {
        "lang": "en", "url": ORIGIN + "/en/", "locale": "en_US", "alternate": "zh_CN",
        "title": "Work Hours & Pay Atlas", "shortName": "Hours & Pay",
        "description": "Explore weekly hours and annual pre-tax pay in PPP dollars across countries, regions, occupations, and job levels.",
        "imageAlt": "Work Hours & Pay Atlas preview. An example scatter plot of weekly hours and annual pre-tax pay in PPP dollars.",
    },
    "zh": {
        "lang": "zh-CN", "url": ORIGIN + "/zh/", "locale": "zh_CN", "alternate": "en_US",
        "title": "\u5de5\u65f6\u4e0e\u85aa\u916c\u5168\u666f", "shortName": "\u5de5\u65f6\u85aa\u916c",
        "description": "\u4ea4\u4e92\u6563\u70b9\u56fe\u6bd4\u8f83\u56fd\u5bb6\u3001\u5730\u533a\u3001\u804c\u4e1a\u4e0e\u804c\u7ea7\u7684\u5468\u5de5\u65f6\uff0c\u4ee5\u53ca\u6309 PPP \u7f8e\u5143\u8868\u793a\u7684\u7a0e\u524d\u5e74\u6536\u5165\u3002",
        "imageAlt": "\u5de5\u65f6\u4e0e\u85aa\u916c\u5168\u666f\u9884\u89c8\u56fe\u3002\u6563\u70b9\u56fe\u793a\u4f8b\u5bf9\u6bd4\u5468\u5de5\u65f6\u4e0e PPP \u7f8e\u5143\u7a0e\u524d\u5e74\u6536\u5165\u3002",
    },
}

PAGE_META_RUNTIME = """
window.PANORAMA_SET_PAGE_META = function (language) {
  const config = window.PANORAMA_PAGE_META;
  const meta = config.languages[language];
  if (!meta) return;
  const localizedRoute = /^\\/(?:en|zh)(?:\\/(?:index\\.html)?)?$/.test(location.pathname);
  const canonical = localizedRoute ? meta.url : config.canonicalRoot;
  const update = (selector, attribute, value) => {
    const element = document.querySelector(selector);
    if (element && value != null) element.setAttribute(attribute, value);
  };
  const content = (name, value) => update('meta[name="' + name + '"]', 'content', value);
  const og = (name, value) => update('meta[property="og:' + name + '"]', 'content', value);
  const link = (rel, value) => update('link[rel="' + rel + '"]', 'href', value);
  document.documentElement.lang = meta.lang;
  document.title = meta.title;
  content('description', meta.description);
  content('apple-mobile-web-app-title', meta.shortName);
  link('canonical', canonical);
  link('manifest', meta.manifest);
  og('title', meta.title);
  og('site_name', meta.title);
  og('description', meta.description);
  og('url', canonical);
  og('locale', meta.locale);
  og('locale:alternate', meta.alternate);
  og('image', meta.image);
  og('image:alt', meta.imageAlt);
  content('twitter:title', meta.title);
  content('twitter:description', meta.description);
  content('twitter:image', meta.image);
  content('twitter:image:alt', meta.imageAlt);
};
"""


def inline_stylesheet(match):
    css = (SOURCE / match.group(1)).read_text(encoding="ascii")
    return f"<style>\n{css}</style>"


def inline_script(match):
    source = (SOURCE / match.group(1)).read_text(encoding="ascii")
    source = re.sub(r"</script", r"<\\/script", source, flags=re.IGNORECASE)
    return f"<script>\n{source}</script>"


def inline_template(data):
    html = (SOURCE / "index.html").read_text(encoding="ascii")
    html = re.sub(r'^  <link rel="icon" [^>]*>\n', '', html, flags=re.MULTILINE)
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_stylesheet, html)
    html = re.sub(r'<script src="([^"]+)"></script>', inline_script, html)
    if re.search(r'<script\b[^>]*\bsrc\s*=|<link\b[^>]*rel\s*=\s*["\x27]?stylesheet', html, re.IGNORECASE):
        raise ValueError("The standalone document still has an external script or stylesheet.")
    if html.count(HEAD_MARKER) != 1:
        raise ValueError("Expected a single BUILD_PAGE_META marker in src/index.html.")
    if html.count(DATA_MARKER) != 1:
        raise ValueError("Expected a single BUILD_ATLAS_DATA marker in src/index.html.")
    return html.replace(DATA_MARKER, f"  <script>\n{atlas_script(data)}</script>", 1)


def write(output, payload):
    if output.exists() and output.read_bytes() == payload:
        return
    output.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=output.parent, delete=False) as temporary:
        temporary.write(payload)
        temporary_path = Path(temporary.name)
    try:
        temporary_path.chmod(0o644)
        temporary_path.replace(output)
    finally:
        temporary_path.unlink(missing_ok=True)


def asset_path(name, contents, publish):
    plain = Path(name)
    digest = sha256(contents).hexdigest()[:16]
    filename = f"{plain.stem}-{digest}{plain.suffix}"
    if publish:
        write(STATIC / "assets" / filename, contents)
    return f"/assets/{filename}"


def assets_for_build(publish):
    return {name: asset_path(name, (BRANDING / name).read_bytes(), publish)
            for name in (*ICONS, "share-en.png", "share-zh.png")}


def manifest(meta, assets):
    icons = [
        {"src": assets[f"{purpose}-{size}.png"], "type": "image/png", "sizes": f"{size}x{size}",
         "purpose": "maskable" if purpose == "maskable" else "any"}
        for purpose in ("icon", "maskable") for size in (192, 512)
    ]
    return {"id": "/", "scope": "/", "start_url": "/", "display": "standalone", "lang": meta["lang"],
            "name": meta["title"], "short_name": meta["shortName"], "description": meta["description"],
            "theme_color": THEME, "background_color": THEME, "icons": icons}


def metadata(assets, publish):
    values = {}
    for language, locale in LOCALES.items():
        data = json.dumps(manifest(locale, assets), indent=2, ensure_ascii=True).encode("ascii") + b"\n"
        values[language] = {
            **locale, "image": ORIGIN + assets[f"share-{language}.png"],
            "manifest": asset_path(f"manifest-{language}.webmanifest", data, publish),
        }
    return values


def attr(value):
    return escape(value, quote=True).encode("ascii", "xmlcharrefreplace").decode("ascii")


def tags(pairs, kind="name"):
    return [f'  <meta {kind}="{name}" content="{attr(value)}">' for name, value in pairs]


def head_for(language, mode, languages, assets, payload_id):
    selected = languages[language]
    lines = tags([
        ("app-build", payload_id), ("description", selected["description"]),
        ("apple-mobile-web-app-title", selected["shortName"]),
    ])
    if mode == "offline":
        encoded = b64encode((BRANDING / "favicon.svg").read_bytes()).decode("ascii")
        lines.append(f'  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,{encoded}">')
        supported = {key: {**item, "manifest": None, "image": None} for key, item in languages.items()}
    else:
        url = selected["url"] if mode == "fixed" else ORIGIN + "/"
        lines.extend(tags([
            ("og:type", "website"), ("og:url", url), ("og:site_name", selected["title"]),
            ("og:title", selected["title"]), ("og:description", selected["description"]),
            ("og:locale", selected["locale"]), ("og:locale:alternate", selected["alternate"]),
            ("og:image", selected["image"]), ("og:image:type", "image/png"),
            ("og:image:width", "1200"), ("og:image:height", "630"), ("og:image:alt", selected["imageAlt"]),
        ], "property"))
        lines.extend(tags([
            ("twitter:card", "summary_large_image"), ("twitter:title", selected["title"]),
            ("twitter:description", selected["description"]), ("twitter:image", selected["image"]),
            ("twitter:image:alt", selected["imageAlt"]),
        ]))
        lines.extend([
            f'  <link rel="canonical" href="{url}">',
            f'  <link rel="alternate" hreflang="en" href="{languages["en"]["url"]}">',
            f'  <link rel="alternate" hreflang="zh-CN" href="{languages["zh"]["url"]}">',
            f'  <link rel="alternate" hreflang="x-default" href="{ORIGIN}/">',
            f'  <link rel="manifest" href="{selected["manifest"]}">',
            f'  <link rel="icon" type="image/x-icon" sizes="16x16 32x32" href="{assets["favicon.ico"]}">',
            f'  <link rel="icon" type="image/png" sizes="32x32" href="{assets["favicon-32.png"]}">',
            f'  <link rel="icon" type="image/svg+xml" sizes="any" href="{assets["favicon.svg"]}">',
            f'  <link rel="apple-touch-icon" sizes="180x180" href="{assets["apple-touch-icon.png"]}">',
        ])
        supported = languages
    config = {"mode": mode, "initial": language, "canonicalRoot": ORIGIN + "/", "languages": supported}
    lines.append(f'  <script>\nwindow.PANORAMA_PAGE_META = {json.dumps(config, ensure_ascii=True)};{PAGE_META_RUNTIME}  </script>')
    return "\n".join(lines)


def render(template, language, mode, languages, assets, payload_id):
    selected = languages[language]
    html = re.sub(r'<html lang="[^"]+">', f'<html lang="{selected["lang"]}">', template, count=1)
    html = re.sub(r'<title>[^<]*</title>', lambda _: f'<title>{attr(selected["title"])}</title>', html, count=1)
    head = head_for(language, mode, languages, assets, payload_id)
    return html.replace(HEAD_MARKER, head, 1).encode("ascii")


def main():
    parser = ArgumentParser(description="Build the self-contained explorer.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--site", action="store_true", help="Build the Pages entry and recovery route.")
    mode.add_argument("--check-data", action="store_true", help="Validate data/atlas.json without writing files.")
    args = parser.parse_args()
    try:
        data = load_atlas(ATLAS)
    except AtlasError as error:
        parser.error(f"data/atlas.json: {error}")
    if args.check_data:
        print(f"Validated {len(data['points'])} points and {len(data['groups'])} groups.")
        print(f"Reference medians: {data['medians']['hours']} h/week and {data['medians']['pay']} PPP USD/year.")
        return
    template = inline_template(data)
    assets = assets_for_build(args.site)
    languages = metadata(assets, args.site)
    payload_id = sha256((template + PAGE_META_RUNTIME + json.dumps(languages, ensure_ascii=True)).encode("ascii")).hexdigest()
    if args.site:
        missing = [name for name in LEGACY_ASSETS if not (STATIC / name).is_file()]
        if missing:
            parser.error("Missing cached-page compatibility assets: " + ", ".join(missing))
        payload = render(template, "en", "root", languages, assets, payload_id)
        write(STATIC / "index.html", payload)
        write(STATIC / "app-bundled-v1.html", payload)
        for language in LOCALES:
            write(STATIC / language / "index.html", render(template, language, "fixed", languages, assets, payload_id))
    else:
        payload = render(template, "en", "offline", languages, assets, payload_id)
        write(OFFLINE, payload)
    print(sha256(payload).hexdigest())


if __name__ == "__main__":
    main()
