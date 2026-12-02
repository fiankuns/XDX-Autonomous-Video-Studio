#!/usr/bin/env python3
"""Record a HUMAN structured approval, or move the project state forward.

Usage (run from the XDX-Autonomous-Video-Studio repo root):
  python3 scripts/record_approval.py <package_dir> "XDX-APPROVE project=... version=... digest=... scopes=..."
  python3 scripts/record_approval.py <package_dir> --transition MCP_PREFLIGHT "reason"
  python3 scripts/record_approval.py <package_dir> --check

Only pass a message that the human user actually typed. Never approve on the agent's own initiative.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path.cwd()))
from intelligence.state_and_approval import ProjectStateManager  # noqa: E402

pkg = Path(sys.argv[1])
mgr = ProjectStateManager(pkg / "project_state.json")
if len(sys.argv) > 2 and sys.argv[2] == "--transition":
    st = mgr.transition(sys.argv[3], reason=sys.argv[4] if len(sys.argv) > 4 else sys.argv[3], package_dir=pkg)
    print("STATE", st["current_state"])
elif len(sys.argv) > 2 and sys.argv[2] == "--check":
    ctx = mgr.build_authorization_context(pkg)
    print("AUTH_OK", mgr.load()["current_state"], ctx.expected_digest[:16])
else:
    st = mgr.record_explicit_user_approval(package_dir=pkg, user_message=sys.argv[2])
    a = st["approval_status"]
    print("APPROVED", a["approval_id"], a["approved_scopes"], "expires", a["expires_at"])
