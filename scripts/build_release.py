#!/usr/bin/env python3
"""Build the installable release packages for Scrawly.

Creates, in dist-release/:

    Scrawly-<version>-Windows-Portable.zip
    Scrawly-<version>-macOS.zip
    Scrawly-<version>-Linux.tar.gz

Each package contains the complete app (with the interface prebuilt) plus a
small launcher that runs scripts/install.py. The Windows Setup.exe is built
separately by scripts/build_windows_installer.py (it needs makensis).

Run:  python scripts/build_release.py
"""
from __future__ import annotations

import argparse
import os
import re
import shutil
import tarfile
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist-release"
SKIP_DIRS = {
    ".git", ".venv", ".freebuff", ".mypy_cache", ".pytest_cache", ".ruff_cache",
    "__pycache__", "node_modules", "dist-release", ".idea", ".vscode",
}
SKIP_FILES = {
    ".env", "scrawly.db", "scrawly.db-journal", "Scrawly.bat", "Scrawly.command",
    "scrawly.sh", "_strings.txt", "_strings_clean.txt", "_strings_left.txt",
    "_real_left.txt", "_extract_strings.cjs",
}
SKIP_SUFFIXES = (".pyc", ".pyo", ".log", ".db-journal")


def version() -> str:
    text = (ROOT / "pyproject.toml").read_text(encoding="utf-8")
    m = re.search(r'^version\s*=\s*"([^"]+)"', text, re.MULTILINE)
    if not m:
        raise SystemExit("Could not read the version from pyproject.toml")
    return m.group(1)


def _copy_tree(dest: Path) -> None:
    """Copy the app into dest, without development-only files."""
    for src in ROOT.rglob("*"):
        rel = src.relative_to(ROOT)
        if any(part in SKIP_DIRS for part in rel.parts):
            continue
        if src.name in SKIP_FILES or src.name.startswith("_strings"):
            continue
        if src.suffix in SKIP_SUFFIXES:
            continue
        if src.is_dir():
            continue
        target = dest / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, target)


INSTALL_TEXT = """\
Scrawly {version}
=================

Windows
-------
1. Extract this folder anywhere (for example Documents\\Scrawly).
2. Double-click  install.bat.
3. Wait for the installer to finish. It creates a private Python environment,
   downloads the crawler browser once, and adds Scrawly to the Start Menu.
4. Open Scrawly from the Start Menu or the Desktop shortcut.

Requirements: Python 3.11+ and git. If they are missing, the installer tries
to install them with winget. If winget is not available, install them from
https://git-scm.com and https://www.python.org/downloads/ and run install.bat
again.

macOS
-----
1. Double-click  install.command.
   If macOS blocks it, open Terminal, run:  chmod +x install.command
   then run:  ./install.command
2. Scrawly appears in Applications / Launchpad.

Linux
-----
1. Open a terminal in this folder.
2. Run:  ./install.sh
   (or:  bash install-local.sh)
3. Scrawly appears in your applications menu.

فارسی
------
۱. بسته را در یک پوشه استخراج کنید.
۲. ویندوز: روی install.bat دوبار کلیک کنید.
   مک: روی install.command دوبار کلیک کنید.
   لینوکس: در ترمینال دستور ./install.sh را اجرا کنید.
۳. صبر کنید تا نصب‌کننده محیط پایتون و مرورگر خزنده را آماده کند.
۴. Scrawly را از منوی برنامه‌ها یا میان‌بر دسکتاپ باز کنید.

پیش‌نیازها: Python 3.11 یا جدیدتر و git. نصب‌کننده در صورت نبود، تلاش می‌کند
آن‌ها را با winget نصب کند.

The interface is Persian by default. Use the EN button (or Settings > Language)
to switch to English.  /  رابط پیش‌فرض فارسی است. با دکمه EN یا تنظیمات > زبان
به انگلیسی بروید.

Project: https://github.com/farsico/scrawly-seo-crawler
"""

LAUNCHERS = {
    "install.bat": (
        "@echo off\r\n"
        "cd /d \"%~dp0\"\r\n"
        "where py >nul 2>&1\r\n"
        "if %errorlevel%==0 (\r\n"
        "  py scripts\\install.py\r\n"
        ") else (\r\n"
        "  python scripts\\install.py\r\n"
        ")\r\n"
        "echo.\r\n"
        "pause\r\n"
    ),
    "install.command": (
        "#!/bin/bash\n"
        "cd \"$(dirname \"$0\")\" || exit 1\n"
        "if ! command -v python3 >/dev/null 2>&1; then\n"
        "  echo \"Python 3.11 or newer is needed. Install it from https://www.python.org/downloads/\"\n"
        "  read -r -p \"Press Enter to close...\" _\n"
        "  exit 1\n"
        "fi\n"
        "python3 scripts/install.py\n"
        "status=$?\n"
        "if [ $status -ne 0 ]; then read -r -p \"Press Enter to close...\" _; fi\n"
        "exit $status\n"
    ),
    "install-local.sh": (
        "#!/bin/bash\n"
        "cd \"$(dirname \"$0\")\" || exit 1\n"
        "exec python3 scripts/install.py\n"
    ),
}


def _add_launchers(dest: Path, ver: str) -> None:
    for name, body in LAUNCHERS.items():
        path = dest / name
        path.write_text(body.replace("{version}", ver), encoding="utf-8", newline="")
        if name != "install.bat":
            os.chmod(path, 0o755)
    (dest / "INSTALL.txt").write_text(INSTALL_TEXT.format(version=ver), encoding="utf-8")


def _zip_dir(src: Path, out: Path, executable: set[str]) -> None:
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for path in sorted(src.rglob("*")):
            if path.is_dir():
                continue
            rel = path.relative_to(src.parent).as_posix()
            info = zipfile.ZipInfo.from_file(path, rel)
            info.compress_type = zipfile.ZIP_DEFLATED
            if rel in executable or rel.endswith(".sh") or rel.endswith(".command"):
                info.external_attr = (0o100755 << 16)
            with open(path, "rb") as fh:
                zf.writestr(info, fh.read())


def _tar_dir(src: Path, out: Path) -> None:
    with tarfile.open(out, "w:gz") as tf:
        for path in sorted(src.rglob("*")):
            rel = path.relative_to(src.parent)
            info = tf.gettarinfo(str(path), arcname=rel.as_posix())
            if path.is_file() and (path.suffix in (".sh", ".command") or path.name == "install.py"):
                info.mode = 0o755
            if path.is_file():
                with open(path, "rb") as fh:
                    tf.addfile(info, fh)
            else:
                tf.addfile(info)


def build(os_name: str, ver: str) -> Path:
    DIST.mkdir(exist_ok=True)
    name = f"Scrawly-{ver}"
    with tempfile.TemporaryDirectory(prefix="scrawly-release-") as tmp:
        pkg = Path(tmp) / name
        pkg.mkdir()
        _copy_tree(pkg)
        _add_launchers(pkg, ver)
        if os_name == "windows":
            out = DIST / f"{name}-Windows-Portable.zip"
            _zip_dir(pkg, out, executable={"install.bat"})
        elif os_name == "macos":
            out = DIST / f"{name}-macOS.zip"
            _zip_dir(pkg, out, executable={"install.command"})
        else:
            out = DIST / f"{name}-Linux.tar.gz"
            _tar_dir(pkg, out)
    print(f"built {out.name} ({out.stat().st_size / 1048576:.1f} MB)")
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", choices=["windows", "macos", "linux"], action="append",
                    help="build only the given package(s)")
    args = ap.parse_args()
    ver = version()
    targets = args.only or ["windows", "macos", "linux"]
    for target in targets:
        build(target, ver)
    # The one-line installers are useful release assets on their own.
    DIST.mkdir(exist_ok=True)
    shutil.copy2(ROOT / "install.sh", DIST / "install.sh")
    shutil.copy2(ROOT / "install.ps1", DIST / "install.ps1")
    print("release packages are in", DIST)


if __name__ == "__main__":
    main()
