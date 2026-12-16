#!/usr/bin/env python3
"""Run the repository's declared checks; stop on the first failure."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--setup", action="store_true")
    parser.add_argument("--quick", action="store_true",
                        help="skip checks marked slow; run them locally before marking ready")
    args = parser.parse_args()
    root = Path(__file__).resolve().parent.parent
    config = json.loads((root / ".quality/config.json").read_text())
    steps = config["setup" if args.setup else "checks"]
    if not steps and not args.setup:
        sys.exit("No checks configured; refusing to report success.")
    if args.quick and not args.setup:
        skipped = [step["name"] for step in steps if step.get("slow")]
        steps = [step for step in steps if not step.get("slow")]
        if skipped:
            print("Skipping slow checks (run them without --quick before marking ready): "
                  + ", ".join(skipped), flush=True)
        if not steps:
            print("No quick checks configured; run without --quick before marking ready.")
            return 0
    for step in steps:
        print("Running: " + step["name"], flush=True)
        try:
            result = subprocess.run(
                ["bash", "-eo", "pipefail", "-c", step["run"]], cwd=root,
                timeout=config["timeout_seconds"], check=False,
            )
        except subprocess.TimeoutExpired:
            sys.exit("Timed out: " + step["name"])
        if result.returncode:
            print("Failed: " + step["name"], file=sys.stderr)
            return 1
    print("Setup complete." if args.setup else
          "Quick checks passed." if args.quick else "All configured checks passed.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
