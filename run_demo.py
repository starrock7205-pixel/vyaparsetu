"""Runnable VyaparSetu Step 4 demo: cases A through E with optional live SIE calls."""

import argparse
import json
import os

from agent import run_case
from demo_data import SCENARIOS
from env_loader import load_env
from sie_client import SIEClient


BADGE_LIVE = "✅ LIVE SIE"
BADGE_FALLBACK = "⚠️ FALLBACK"


def _badge(fallback: dict) -> str:
    return BADGE_FALLBACK if fallback.get("fallback") else BADGE_LIVE


def _print_pretty_summary(payload: dict) -> None:
    engine = payload.get("engine") or {}
    print("\n" + "=" * 64)
    print("VyaparSetu Demo Summary")
    print(f"Engine backend : {engine.get('backend')}")
    print(f"Live SIE        : {'yes' if engine.get('live_configured') else 'no'}")
    print("=" * 64)
    for scenario in payload.get("scenarios") or []:
        fallback = scenario.get("fallback") or {}
        outbound = scenario.get("outbound_message") or {}
        guard = scenario.get("guard") or {}
        result = scenario.get("result") or {}
        print("-" * 64)
        print(f"Case {scenario.get('case')} — status: {scenario.get('status')}")
        print(f"  Input format : {scenario.get('input', {}).get('input_format')}")
        print(f"  Language      : {scenario.get('input', {}).get('language')}")
        print(f"  Raw input     : {scenario.get('input', {}).get('raw_input')}")
        print(f"  SIE call      : {_badge(fallback)}")
        print(f"  Fallback reason: {fallback.get('fallback_reason')}")
        print(f"  Decision      : status={scenario.get('status')}, commit_blocked={guard.get('commit_blocked')}, hold_required={guard.get('hold_required')}")
        print(f"  Guard checks : {', '.join(f"{c.get('check')}={'PASS' if c.get('passed') else 'FAIL'}" for c in guard.get('checks') or [])}")
        print(f"  Outbound      : {outbound.get('text')}")
    print("=" * 64)


def main() -> None:
    parser = argparse.ArgumentParser(description="VyaparSetu Step 4 demo runner")
    parser.add_argument("--pretty", action="store_true", help="Print a clean human-readable summary instead of raw JSON")
    args = parser.parse_args()

    env = load_env()
    backend = os.getenv("SIE_BACKEND", "sie" if env.get("SIE_API_KEY") else "mock")
    client = SIEClient(backend=backend, api_key=env.get("SIE_API_KEY") or None, timeout_s=45.0)
    outputs = [run_case(scenario, client) for scenario in SCENARIOS]
    payload = {
        "demo": "VyaparSetu Step 4",
        "engine": client.status(),
        "scenarios": outputs,
    }
    if args.pretty:
        _print_pretty_summary(payload)
    else:
        print(json.dumps(payload, ensure_ascii=False, indent=2))
    with open("demo_output.json", "w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)
        handle.write("\n")


if __name__ == "__main__":
    main()
