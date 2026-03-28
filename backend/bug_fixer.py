from openai import OpenAI
import os
import json
import re

api_key = os.environ.get("OPENAI_API_KEY", "YOUR_API_KEY")
client = OpenAI(api_key=api_key)

def fix_code(code: str) -> dict:
    """
    Returns a structured dict:
    {
      "fixed_code": str,
      "explanation": str,
      "confidence": "low" | "medium" | "high",
      "changes": [ {"line": int, "issue": str, "fix": str} ]
    }
    Falls back to a safe mock if the API key is not set or an error occurs.
    """

    if not api_key or api_key == "YOUR_API_KEY":
        return {
            "fixed_code": code + "\n# Note: Set OPENAI_API_KEY to get real AI fixes.",
            "explanation": "AI fix is unavailable because no OpenAI API key is configured. Please set the OPENAI_API_KEY environment variable.",
            "confidence": "low",
            "changes": []
        }

    prompt = f"""You are Fixer AI, an expert software engineer and security researcher.

Analyze the code below. Fix ALL bugs, security issues, and bad practices.

Respond ONLY with a valid raw JSON object (no markdown fences) with this exact shape:
{{
  "fixed_code": "<complete corrected code as a plain string>",
  "explanation": "<one clear paragraph explaining every bug found and how each was fixed>",
  "confidence": "<low | medium | high>",
  "changes": [
    {{"line": <approximate line number>, "issue": "<what was wrong>", "fix": "<what was changed>"}}
  ]
}}

Original code:
```python
{code}
```"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2
        )
        raw = response.choices[0].message.content.strip()

        # Strip any accidental markdown fences
        raw = re.sub(r"^```[a-z]*\n?", "", raw, flags=re.MULTILINE)
        raw = re.sub(r"```$", "", raw, flags=re.MULTILINE)
        raw = raw.strip()

        parsed = json.loads(raw)

        # Ensure all required keys exist
        return {
            "fixed_code":  parsed.get("fixed_code", code),
            "explanation": parsed.get("explanation", "AI could not generate an explanation."),
            "confidence":  parsed.get("confidence", "medium"),
            "changes":     parsed.get("changes", [])
        }

    except json.JSONDecodeError:
        # AI returned something that isn't JSON — still return the text as fixed code
        return {
            "fixed_code":  raw,
            "explanation": "AI returned unstructured output. The fixed code is shown as-is.",
            "confidence":  "medium",
            "changes":     []
        }
    except Exception as e:
        return {
            "fixed_code":  code,
            "explanation": f"Error calling OpenAI: {str(e)}",
            "confidence":  "low",
            "changes":     []
        }
