from pydantic import BaseModel
from typing import Optional

class GenerateFixRequest(BaseModel):
    code_snippet: str
    vulnerability_type: str = ""
    vulnerability_id: Optional[str] = None
    language: Optional[str] = "python"

class GenerateFixResponse(BaseModel):
    original_code: str
    fixed_code: str
    explanation: str
    confidence: float

class ExplainVulnerabilityRequest(BaseModel):
    code_snippet: str
    vulnerability_type: str = ""
    message: str = ""

class ExplainVulnerabilityResponse(BaseModel):
    explanation: str

class AIChatRequest(BaseModel):
    question: str
    context: Optional[str] = None

class AIChatResponse(BaseModel):
    answer: str

class WorkspaceChatRequest(BaseModel):
    command: str
    file_path: str = ""
    code: str = ""
    repo_url: str = ""

class WorkspaceChatResponse(BaseModel):
    message: str
    original_code: Optional[str] = None
    fixed_code: Optional[str] = None
    explanation: Optional[str] = None
    confidence: Optional[float] = None
    tool_calls: Optional[list] = None
    pr_url: Optional[str] = None
    index_result: Optional[list] = None
