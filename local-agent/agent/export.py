"""담당자가 승인한 값만 저장하고, 저장 직전에 민감값을 다시 검사한다."""
import json
import re
from pathlib import Path

from agent.extract import _PLACEHOLDER
from agent.redact import PATTERNS, _name_pattern
from agent.schema import missing_required, question_errors

OUTPUT_PATH = Path(__file__).resolve().parent.parent / "outputs" / "quest_input.json"


class ExportBlocked(Exception):
    def __init__(self, problems):
        super().__init__("; ".join(problems))
        self.problems = problems


def _flatten(value):
    return json.dumps(value, ensure_ascii=False) if isinstance(value, (dict, list)) else str(value)


def find_leaks(fields, mapping, terms, hidden=()):
    """걸린 필드와 종류만 돌려준다. 값을 담으면 화면과 로그로 다시 샌다."""
    names = [value for label, value in mapping.items() if label.startswith("[직원")]
    literals = sorted({*mapping.values(), *terms, *hidden} - {""}, key=len, reverse=True)
    checks = list(PATTERNS)
    if names:
        checks.append(("직원 이름", _name_pattern(names)))
    if literals:
        checks.append(("가린 값", re.compile("|".join(map(re.escape, literals)), re.I)))
    # 표지가 남은 문장은 지원자에게 뜻이 통하지 않고 무엇을 가렸는지도 드러낸다.
    checks.append(("가림 표지", _PLACEHOLDER))

    leaks = []
    for key, value in fields.items():
        text = _flatten(value)
        leaks += [(key, kind) for kind in dict.fromkeys(kind for kind, pattern in checks if pattern.search(text))]
    return leaks


def export_quest_input(fields, approved, mapping, terms, hidden=(), path=None):
    if approved != fields:
        raise ExportBlocked(["승인된 값과 현재 값이 다릅니다. 다시 승인하세요"])
    problems = [f"{key}: 필수 값이 비어 있음" for key in missing_required(fields)]
    problems += [f"{key}: {kind}" for key, kind in find_leaks(fields, mapping, terms, hidden)]
    if "quest_questions" in fields:
        questions = fields["quest_questions"]
        if not isinstance(questions, list) or len(questions) != 1:
            problems.append("선택형 문항 한 개를 확인하세요")
        else:
            problems.extend(question_errors(questions[0]))
    if problems:
        raise ExportBlocked(problems)
    path = Path(path or OUTPUT_PATH)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(fields, ensure_ascii=False, indent=2), encoding="utf-8")
    return path
