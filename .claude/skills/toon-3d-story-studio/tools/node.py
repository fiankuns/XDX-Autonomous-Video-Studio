"""Run a Node script with the right Node.js (private .runtime/node from setup.py, else system node).
Usage: python3 node.py <script.js> [args...]     e.g. python3 tools/node.py tools/qa_framing.js EP/build"""
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import toolenv
n = toolenv.node()
if not n: sys.exit('Node.js not found -> run: python3 setup.py')
sys.exit(subprocess.run([n] + sys.argv[1:]).returncode)
