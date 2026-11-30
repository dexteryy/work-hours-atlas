from pathlib import Path
import re


ROOT = Path(__file__).resolve().parent
APP = ROOT / "public"
OUTPUT = ROOT / "work-hours-explorer.html"


def replace_stylesheet(match):
    css = (APP / match.group(1)).read_text(encoding="ascii")
    return f"<style>\n{css}</style>"


def replace_script(match):
    source = (APP / match.group(1)).read_text(encoding="ascii")
    source = re.sub(r"</script", r"<\\/script", source, flags=re.IGNORECASE)
    return f"<script>\n{source}</script>"


def main():
    html = (APP / "index.html").read_text(encoding="ascii")
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', replace_stylesheet, html)
    html = re.sub(r'<script src="([^"]+)"></script>', replace_script, html)
    OUTPUT.write_text(html, encoding="ascii")
    print(OUTPUT)


if __name__ == "__main__":
    main()
