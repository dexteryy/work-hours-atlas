from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
import re
from tempfile import NamedTemporaryFile


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "src" if (ROOT / "src").is_dir() else ROOT
OFFLINE = (
    ROOT / "work-hours-explorer.html"
    if SOURCE != ROOT
    else ROOT.parent / "work-hours-explorer.html"
)
LEGACY_ASSETS = ("app.css", "chart.js", "copy.js", "data.js", "main.js")


def inline_stylesheet(match):
    css = (SOURCE / match.group(1)).read_text(encoding="ascii")
    return f"<style>\n{css}</style>"


def inline_script(match):
    source = (SOURCE / match.group(1)).read_text(encoding="ascii")
    source = re.sub(r"</script", r"<\\/script", source, flags=re.IGNORECASE)
    return f"<script>\n{source}</script>"


def render():
    html = (SOURCE / "index.html").read_text(encoding="ascii")
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_stylesheet, html)
    html = re.sub(r'<script src="([^"]+)"></script>', inline_script, html)
    if re.search(r'<script\b[^>]*\bsrc\s*=|<link\b[^>]*rel\s*=\s*["\x27]?stylesheet', html, re.IGNORECASE):
        raise ValueError("The standalone document still has an external script or stylesheet.")
    payload_id = sha256(html.encode("ascii")).hexdigest()
    tag = f'  <meta name="app-build" content="{payload_id}">'
    return html.replace('  <meta charset="utf-8">', f'  <meta charset="utf-8">\n{tag}', 1).encode("ascii")


def write(output, payload):
    if output.exists() and output.read_bytes() == payload:
        return
    with NamedTemporaryFile(dir=output.parent, delete=False) as temporary:
        temporary.write(payload)
        temporary_path = Path(temporary.name)
    try:
        temporary_path.chmod(0o644)
        temporary_path.replace(output)
    finally:
        temporary_path.unlink(missing_ok=True)


def main():
    parser = ArgumentParser(description="Build the self-contained explorer.")
    parser.add_argument("--site", action="store_true", help="Build the Pages entry and recovery route.")
    args = parser.parse_args()
    payload = render()
    if args.site:
        static = ROOT / "public"
        missing = [name for name in LEGACY_ASSETS if not (static / name).is_file()]
        if missing:
            parser.error("Missing cached-page compatibility assets: " + ", ".join(missing))
        write(static / "index.html", payload)
        write(static / "app-bundled-v1.html", payload)
    else:
        write(OFFLINE, payload)
    print(sha256(payload).hexdigest())


if __name__ == "__main__":
    main()
