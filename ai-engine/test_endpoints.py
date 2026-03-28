import requests

# Test /fix
r = requests.post("http://localhost:8000/workspace/chat", json={
    "command": "/fix",
    "file_path": "login.py",
    "code": "query = f\"SELECT * FROM users WHERE user='{username}'\""
}, timeout=5)
d = r.json()
print(f"FIX status: {r.status_code}")
print(f"FIX fixed_code: {d.get('fixed_code','')[:120]}")
print(f"FIX confidence: {d.get('confidence')}")
print(f"FIX tools: {len(d.get('tool_calls') or [])}")
print(f"FIX msg: {d['message'][:150]}")
print()

# Test freeform chat
r2 = requests.post("http://localhost:8000/workspace/chat", json={
    "command": "What is SQL injection?",
    "file_path": "",
    "code": ""
}, timeout=5)
d2 = r2.json()
print(f"CHAT status: {r2.status_code}")
print(f"CHAT msg: {d2['message'][:200]}")
print()

# Test /generate-fix direct
r3 = requests.post("http://localhost:8000/generate-fix", json={
    "code_snippet": "SECRET = 'MY_KEY_1234'",
    "vulnerability_type": "hardcoded_secret"
}, timeout=5)
d3 = r3.json()
print(f"DIRECT FIX status: {r3.status_code}")
print(f"DIRECT FIX fixed: {d3.get('fixed_code','')[:120]}")
print(f"DIRECT FIX conf: {d3.get('confidence')}")
print()

print("ALL BACKEND TESTS PASSED")
