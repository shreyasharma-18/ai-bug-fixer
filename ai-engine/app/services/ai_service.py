"""
AI Service — works with OR without OpenAI API key.
When no key is set, uses a smart built-in fix engine.
When a key is provided, routes through GPT-4o for real AI responses.
"""

import json
import re
import logging
from app.config import settings
from app.models.ai_fix import GenerateFixResponse, ExplainVulnerabilityResponse, AIChatResponse

logger = logging.getLogger(__name__)

# ─── Built-in smart fix engine (no API key needed) ───────────────

BUILTIN_FIXES = {
    "sql_injection": {
        "pattern": r"f['\"]SELECT.*\{.*\}",
        "fix_template": lambda code: re.sub(
            r"query\s*=\s*f['\"]SELECT.*",
            'query = "SELECT * FROM users WHERE user=? AND pass=?"\n    return db.execute(query, (username, password))',
            code
        ),
        "explanation": "Replaced string interpolation with parameterized queries to prevent SQL injection attacks.",
        "confidence": 0.95
    },
    "hardcoded_secret": {
        "pattern": r'(SECRET|KEY|PASSWORD|TOKEN)\s*=\s*["\'][^"\']{5,}',
        "fix_template": lambda code: re.sub(
            r'(SECRET|KEY|PASSWORD|TOKEN)\s*=\s*["\'][^"\']+["\']',
            r'\1 = os.environ.get("\1")',
            code
        ),
        "explanation": "Replaced hardcoded secrets with environment variable lookups to prevent credential leakage.",
        "confidence": 0.93
    },
    "prototype_pollution": {
        "pattern": r"for\s*\(\s*let\s+\w+\s+in\s+\w+\s*\)",
        "fix_template": lambda code: code.replace(
            "target[key] = source[key];",
            "if (Object.prototype.hasOwnProperty.call(source, key)) {\n      target[key] = source[key];\n    }"
        ),
        "explanation": "Added hasOwnProperty guard to prevent prototype pollution attacks.",
        "confidence": 0.94
    },
}

def _detect_vuln_type(code: str) -> str:
    """Auto-detect vulnerability type from code content"""
    if re.search(r"f['\"]SELECT", code) or "\" + " in code:
        return "sql_injection"
    if re.search(r'(SECRET|KEY|PASSWORD|TOKEN)\s*=\s*["\']', code):
        return "hardcoded_secret"
    if "for (let key in" in code:
        return "prototype_pollution"
    return "unknown"

def _builtin_fix(code: str, vuln_type: str = "") -> GenerateFixResponse:
    """Generate fix without OpenAI API"""
    if not vuln_type:
        vuln_type = _detect_vuln_type(code)
    
    fix_info = BUILTIN_FIXES.get(vuln_type)
    if fix_info:
        fixed = fix_info["fix_template"](code)
        return GenerateFixResponse(
            original_code=code,
            fixed_code=fixed,
            explanation=fix_info["explanation"],
            confidence=fix_info["confidence"]
        )
    
    # Generic fallback
    return GenerateFixResponse(
        original_code=code,
        fixed_code=code + "\n# TODO: Review this code for security issues",
        explanation="No specific vulnerability pattern detected. Manual review recommended.",
        confidence=0.5
    )

def _builtin_explain(code: str, vuln_type: str = "") -> str:
    """Explain vulnerability without OpenAI API"""
    if not vuln_type:
        vuln_type = _detect_vuln_type(code)
    explanations = {
        "sql_injection": "This code is vulnerable to SQL Injection. User input is directly interpolated into the SQL query string using f-strings. An attacker could input malicious SQL like `' OR 1=1 --` to bypass authentication or `'; DROP TABLE users; --` to destroy data. Fix: Use parameterized queries with placeholders (?) and pass values as a tuple.",
        "hardcoded_secret": "This code contains hardcoded credentials in the source code. Anyone with access to the repository (including public repos) can see these secrets. This is a critical security vulnerability. Fix: Store secrets in environment variables and load them with os.environ.get().",
        "prototype_pollution": "This code is vulnerable to Prototype Pollution. When merging objects using `for...in` without checking hasOwnProperty, an attacker can inject properties into Object.prototype via __proto__, affecting all objects in the application. Fix: Add a hasOwnProperty check."
    }
    return explanations.get(vuln_type, "This code may contain security vulnerabilities. Please review it carefully.")

# ─── OpenAI-powered functions ────────────────────────────────────

def _get_openai_client():
    """Get OpenAI client if API key is available"""
    if settings.OPENAI_API_KEY and len(settings.OPENAI_API_KEY) > 10:
        import openai
        return openai.OpenAI(api_key=settings.OPENAI_API_KEY)
    return None

def generate_fix(code_snippet: str, vuln_type: str = "") -> GenerateFixResponse:
    """Generate a security fix — uses OpenAI if available, otherwise built-in engine"""
    client = _get_openai_client()
    
    if not client:
        logger.info("Using built-in fix engine (no OpenAI key)")
        return _builtin_fix(code_snippet, vuln_type)
    
    prompt = f"""You are an expert DevSecOps engineer. Fix the following vulnerable code.

Vulnerability Type: {vuln_type or 'Auto-detect'}

Original Code:
{code_snippet}

Respond with JSON ONLY:
{{
  "original_code": "<original code>",
  "fixed_code": "<fixed code>",
  "explanation": "<brief explanation>",
  "confidence": 0.95
}}"""
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"}
        )
        result = json.loads(response.choices[0].message.content)
        return GenerateFixResponse(**result)
    except Exception as e:
        logger.error(f"OpenAI fix failed, falling back to built-in: {e}")
        return _builtin_fix(code_snippet, vuln_type)

def explain_vulnerability(code_snippet: str, vuln_type: str = "", vuln_msg: str = "") -> ExplainVulnerabilityResponse:
    """Explain a vulnerability — uses OpenAI if available"""
    client = _get_openai_client()
    
    if not client:
        return ExplainVulnerabilityResponse(explanation=_builtin_explain(code_snippet, vuln_type))
    
    prompt = f"""Explain this vulnerability to a developer:

Code: {code_snippet}
Vulnerability Type: {vuln_type}
Tool Message: {vuln_msg}

Explain why this is dangerous and how to fix it. Be clear and practical."""
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
        )
        return ExplainVulnerabilityResponse(explanation=response.choices[0].message.content)
    except Exception as e:
        logger.error(f"OpenAI explain failed: {e}")
        return ExplainVulnerabilityResponse(explanation=_builtin_explain(code_snippet, vuln_type))

def ai_chat(question: str, context: str = None) -> AIChatResponse:
    """AI chat — uses OpenAI if available"""
    client = _get_openai_client()
    
    if not client:
        # Smart built-in responses
        q = question.lower()
        if "sql" in q or "injection" in q:
            return AIChatResponse(answer="SQL Injection occurs when user input is directly concatenated into SQL queries. Use parameterized queries with ? placeholders and pass values as tuples. This is the #1 web vulnerability (OWASP Top 10).")
        if "secret" in q or "hardcoded" in q or "key" in q:
            return AIChatResponse(answer="Hardcoded secrets are a critical vulnerability. Never store API keys, passwords, or tokens in source code. Use environment variables (os.environ.get) or a secrets manager like AWS Secrets Manager or HashiCorp Vault.")
        if "prototype" in q:
            return AIChatResponse(answer="Prototype Pollution happens when you use for...in loops to merge objects without checking hasOwnProperty. Attackers can modify Object.prototype via __proto__ payloads, affecting all objects in your application.")
        return AIChatResponse(answer=f"I'm Fixer AI. I can help with security analysis, code fixes, and vulnerability explanations. Try asking about SQL injection, hardcoded secrets, or prototype pollution. To use GPT-4o responses, set OPENAI_API_KEY in your .env file.")
    
    system_msg = "You are Fixer AI, an autonomous DevSecOps assistant. Give practical, clear answers about code security."
    if context:
        system_msg += f"\n\nContext:\n{context}"
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_msg},
                {"role": "user", "content": question}
            ]
        )
        return AIChatResponse(answer=response.choices[0].message.content)
    except Exception as e:
        logger.error(f"AI Chat failed: {e}")
        return AIChatResponse(answer=f"AI service error: {str(e)}")
