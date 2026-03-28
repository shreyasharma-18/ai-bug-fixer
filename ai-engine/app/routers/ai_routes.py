from fastapi import APIRouter
from app.models.ai_fix import (
    GenerateFixRequest, GenerateFixResponse,
    ExplainVulnerabilityRequest, ExplainVulnerabilityResponse,
    AIChatRequest, AIChatResponse
)
from app.services.ai_service import generate_fix, explain_vulnerability, ai_chat

router = APIRouter()

@router.post("/generate-fix", response_model=GenerateFixResponse)
async def api_generate_fix(request: GenerateFixRequest):
    """Takes vulnerable code and returns an AI generated fix."""
    return generate_fix(request.code_snippet, request.vulnerability_type)

@router.post("/explain-vulnerability", response_model=ExplainVulnerabilityResponse)
async def api_explain_vulnerability(request: ExplainVulnerabilityRequest):
    """AI explains why a vulnerability is dangerous."""
    return explain_vulnerability(request.code_snippet, request.vulnerability_type, request.message)

@router.post("/ai-chat", response_model=AIChatResponse)
async def api_ai_chat(request: AIChatRequest):
    """AI assistant for developers to ask questions about vulnerabilities."""
    return ai_chat(request.question, request.context)
