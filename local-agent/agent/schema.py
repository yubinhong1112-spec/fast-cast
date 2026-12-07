"""LLM 응답과 quest_input 필드를 검증한다."""
from jsonschema import Draft202012Validator

REQUIRED = ("role", "task", "goal", "decision_criteria", "constraints", "deliverable")
CANDIDATE_KINDS = ["고객사", "인플루언서", "개인사정", "기타"]

_TEXT = {"type": "string"}

# 기대값의 비율은 채널명이 키인 객체지만, 키가 고정되지 않으면 Ollama format으로 강제할 수 없어
# LLM에는 목록으로 받고 to_quest_input에서 기대값 구조로 바꾼다.
LLM_SCHEMA = {
    "type": "object",
    "properties": {
        "company_context": _TEXT,
        "task": _TEXT,
        "goal": _TEXT,
        "current_allocation_ratio": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {"channel": _TEXT, "ratio": _TEXT},
                "required": ["channel", "ratio"],
            },
        },
        "observed_pattern": _TEXT,
        "deliverable": _TEXT,
    },
    "required": ["company_context", "task", "goal", "current_allocation_ratio", "observed_pattern", "deliverable"],
}
# 2026-11-22 실측: 업무 필드와 한 번에 요청하면 남은 민감값 6건에 후보를 0개 냈다.
CANDIDATE_SCHEMA = {
    "type": "object",
    "properties": {
        "secret_candidates": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {"text": _TEXT, "kind": {"type": "string", "enum": CANDIDATE_KINDS}},
                "required": ["text", "kind"],
            },
        },
    },
    "required": ["secret_candidates"],
}


QUESTION_TEXT = {"type": "string", "minLength": 3, "maxLength": 320, "pattern": r"\S"}
OPTION_TEXT = {**QUESTION_TEXT, "maxLength": 160}
QUESTION_SCHEMA = {
    "type": "object", "additionalProperties": False,
    "properties": {
        "prompt": QUESTION_TEXT,
        "options": {"type": "array", "items": OPTION_TEXT, "minItems": 3, "maxItems": 3, "uniqueItems": True},
        "correct": {"type": "integer", "minimum": 0, "maximum": 2},
        "explanation": QUESTION_TEXT,
    },
    "required": ["prompt", "options", "correct", "explanation"],
}


def question_errors(question):
    errors = schema_errors(question, QUESTION_SCHEMA)
    if not errors and len({option.strip().casefold() for option in question["options"]}) != 3:
        errors.append("서로 다른 선택지 3개가 필요합니다")
    return errors


def schema_errors(data, schema):
    # 오류 문구에 응답 값이 그대로 들어가면 로그로 새므로 위치와 규칙 이름만 남긴다.
    return [
        f"{'/'.join(map(str, error.absolute_path)) or '(최상위)'}: {error.validator}"
        for error in Draft202012Validator(schema).iter_errors(data)
    ]


def to_quest_input(data, docs, role="마케팅"):
    def texts(key):
        return [item.strip() for item in data[key] if item.strip()]

    return {
        "role": role,
        "company_context": data["company_context"].strip(),
        "task": data["task"].strip(),
        "goal": data["goal"].strip(),
        "decision_criteria": texts("decision_criteria"),
        "constraints": texts("constraints"),
        "current_allocation_ratio": {
            item["channel"].strip(): item["ratio"].strip()
            for item in data["current_allocation_ratio"]
            if item["channel"].strip() and item["ratio"].strip()
        },
        "observed_pattern": data["observed_pattern"].strip(),
        "deliverable": data["deliverable"].strip(),
        "work_style_signals": texts("work_style_signals"),
        # 출처를 모델이 지어내지 못하게 실제로 넣은 문서 제목을 쓴다.
        "source_files": [f"{doc['source']} ({'카카오톡' if doc['tool'] == 'kakao' else '노션'})" for doc in docs],
        # 담당자가 3단계 검토에서 채운다.
        "excluded_by_reviewer": "",
    }


def missing_required(fields):
    return [key for key in REQUIRED if not fields.get(key)]
