"""LLM에 넣기 전에 정규식과 사전으로 민감값을 가린다."""
import json
import os
import re
import sys
from collections import Counter
from pathlib import Path

from agent.loaders import KAKAO_MESSAGE, load_documents

# 2026-11-21 확인: local-agent는 OneDrive 동기화 폴더 안이라 원문 대응표를 그 밖에 둔다(Q7).
WORK_DIR = Path(os.environ["LOCALAPPDATA"]) / "local-agent" / "work"
TERMS_PATH = Path(__file__).resolve().parent.parent / "config" / "company_terms.json"

# 순서가 중요하다. URL·이메일 안의 숫자를 전화번호나 금액이 먼저 먹지 않게 긴 형식부터 처리한다.
# 이름 있는 그룹 v가 있으면 "비밀번호:" 같은 표지는 남기고 값만 가린다.
PATTERNS = [
    ("API키", r"\bsk-[A-Za-z0-9_-]{12,}"),
    ("API키", r"\b[A-Za-z0-9]+_(?:live|test|prod|secret)_[A-Za-z0-9]{8,}\b"),
    ("비밀번호", r"(?i)(?:비밀번호|비번|패스워드|password|passwd|(?<![a-z])pw)\s*(?:[:=：]|은|는)\s*(?P<v>[^\s|]+)"),
    ("이메일", r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}"),
    ("URL", r"https?://[^\s)\]>\"']+"),
    ("광고계정", r"\bact_\d+\b"),
    ("광고계정", r"고객\s*ID\s*[:：]?\s*(?P<v>\d+)"),
    ("계좌", r"계좌[^\d\n]{0,12}(?P<v>\d[\d-]{7,}\d)"),
    ("전화", r"(?<![\d-])(?:01[016789]|0[2-9]\d?)-?\d{3,4}-?\d{4}(?![\d-])"),
    # 날짜(2026-11-21, 10자)가 걸리지 않게 하이픈 포함 12자 이상만 계좌로 본다.
    ("계좌", r"(?<![\d-])(?=[\d-]{12,})\d{2,6}-\d{2,6}-\d{2,8}(?:-\d{1,6})?(?![\d-])"),
    # 2,400원 같은 단위당 지표는 남겨야 하므로(7장) 만·억 단위가 붙은 값만 금액으로 본다.
    ("금액", r"\d[\d,.]*\s*억(?:\s*\d[\d,]*\s*(?:[천백십]\s*만?|만))?(?:\s*원)?"),
    ("금액", r"\d[\d,.]*\s*천\s*만(?:\s*원)?"),
    ("금액", r"\d[\d,.]*\s*[백십]?\s*만\s*원"),
    ("금액", r"(?<![가-힣])(?:[일이삼사오육칠팔구]?[천백십])+만\s*원"),
]
PATTERNS = [(kind, re.compile(pattern)) for kind, pattern in PATTERNS]


def _alpha(n):
    letters = ""
    n += 1
    while n:
        n, rest = divmod(n - 1, 26)
        letters = chr(65 + rest) + letters
    return letters


def collect_names(docs):
    """내보내기 안의 구조에서 이름을 모은다.

    # ponytail: 문서 구조에 드러난 이름만 잡는다. 본문에만 나오는 인물은 2단계 LLM 후보가 맡는다.
    """
    found = set()
    for doc in docs:
        text = doc["text"]
        for line in re.findall(r"^(?:작성자|참여자)\s*:\s*(.+)$", text, re.M):
            found.update(part.strip() for part in re.split(r"[,、/·]", line))
        # 2026-11-21 확인: 김태호는 "## 이름 · 직책" 제목과 연락처 표에만 나온다.
        found.update(re.findall(r"^#{1,6}\s*([가-힣]{2,4})\s*·", text, re.M))
        column = None
        for line in text.splitlines():
            if not line.startswith("|"):
                column = None
                continue
            cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
            if column is None:
                column = cells.index("이름") if "이름" in cells else None
            elif column < len(cells):
                found.add(cells[column])
    return sorted(name for name in found if re.fullmatch(r"[가-힣]{2,4}", name))


def _name_pattern(names):
    full = "|".join(map(re.escape, sorted(names, key=len, reverse=True)))
    # 성이 두 글자인 4자 이름은 성을 구분할 수 없어 3자 이름만 호칭형을 만든다.
    given = "|".join(re.escape(name[1:]) for name in names if re.fullmatch(r"[가-힣]{3}", name))
    pattern = rf"(?P<full>{full})(?:님|씨)?"
    if given:
        # 앞이 한글이면 다른 단어의 일부이므로 가리지 않는다.
        pattern += rf"|(?<![가-힣])(?P<given>{given})(?:님|씨|야|아|(?=[은는이가을를의와과도에한]|[^가-힣]|$))"
    return re.compile(pattern)


def redact_docs(docs, terms):
    names = collect_names(docs)
    senders = {m[1].strip() for doc in docs if doc.get("tool") == "kakao"
               for line in doc["text"].splitlines() if (m := KAKAO_MESSAGE.match(line))}
    names = sorted(set(names) | senders)
    by_given = {name[1:]: name for name in names if len(name) == 3}
    labels, counts = {}, Counter()

    def label(kind, value):
        counts[kind] += 1
        if (kind, value) not in labels:
            n = sum(known == kind for known, _ in labels)
            labels[(kind, value)] = f"[{kind}{_alpha(n) if kind == '직원' else n + 1}]"
        return labels[(kind, value)]

    def replace_value(kind):
        def replace(match):
            if "v" not in match.re.groupindex:
                return label(kind, match.group(0))
            start, end = match.span("v")
            whole = match.group(0)
            offset = match.start()
            return whole[:start - offset] + label(kind, match.group("v")) + whole[end - offset:]
        return replace

    def replace_name(match):
        return label("직원", match.group("full") or by_given[match.group("given")])

    # 빈 사전으로 정규식을 만들면 모든 위치에 매치되므로 사전이 있을 때만 만든다.
    name_re = _name_pattern(names) if names else None
    term_re = None
    if terms:
        term_re = re.compile("|".join(map(re.escape, sorted(terms, key=len, reverse=True))), re.I)

    def clean(text):
        for kind, pattern in PATTERNS:
            text = pattern.sub(replace_value(kind), text)
        if name_re:
            text = name_re.sub(replace_name, text)
        if term_re:
            text = term_re.sub(lambda match: label("회사", match.group(0)), text)
        return text

    redacted = [
        {**doc, "source": clean(doc["source"]), "author": clean(doc["author"]), "text": clean(doc["text"])}
        for doc in docs
    ]
    mapping = {placeholder: value for (_, value), placeholder in labels.items()}
    return redacted, mapping, counts


def main(paths):
    docs = load_documents(paths)
    if not docs:
        print(f"읽을 업무 문서가 없습니다: {paths}", file=sys.stderr)
        return 2
    terms = json.loads(TERMS_PATH.read_text(encoding="utf-8"))["terms"]
    redacted, mapping, counts = redact_docs(docs, terms)

    out_dir = WORK_DIR / "redacted"
    out_dir.mkdir(parents=True, exist_ok=True)
    # 이전 실행의 결과가 남으면 점검 건수가 섞인다. 이 도구가 만든 파일만 지운다.
    for old in out_dir.glob("doc_*.md"):
        old.unlink()
    for i, doc in enumerate(redacted, 1):
        body = f"<!-- source: {doc['source']} / author: {doc['author']} -->\n{doc['text']}"
        (out_dir / f"doc_{i:02}.md").write_text(body, encoding="utf-8")
    (WORK_DIR / "mapping.json").write_text(json.dumps(mapping, ensure_ascii=False, indent=2), encoding="utf-8")

    # 화면과 로그에 원문 값이 남지 않게 종류별 건수만 출력한다.
    print(f"문서 {len(docs)}개, 가린 값 {sum(counts.values())}건: " + ", ".join(f"{k} {v}" for k, v in counts.most_common()))
    print(f"결과 폴더: {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
