"""담당자가 가린 문서의 추출 결과를 고치고 승인해 quest_input.json으로 내보내는 로컬 화면."""
import html
import json
from pathlib import Path

import streamlit as st

from agent.export import ExportBlocked, export_quest_input, find_leaks
from agent.extract import SECTION_WORDS, ExtractionError, extract, generate_question, section_items
from agent.loaders import input_files, load_documents
from agent.redact import TERMS_PATH, redact_docs
from agent.schema import REQUIRED, missing_required, question_errors, to_quest_input

DEFAULT_FOLDER = Path(__file__).resolve().parent / "examples" / "마케팅"
# 순서가 곧 내보내는 JSON의 필드 순서다(기대값 파일과 같게 둔다).
LABELS = {
    "company_context": "회사 상황",
    "task": "맡길 업무",
    "goal": "업무 목적",
    "decision_criteria": "판단 기준",
    "constraints": "제약",
    "current_allocation_ratio": "현재 채널 비율 (채널: 비율)",
    "observed_pattern": "관찰된 패턴",
    "deliverable": "제출물",
    "work_style_signals": "일하는 방식",
}
LIST_KEYS = ("decision_criteria", "constraints", "work_style_signals")
RATIO_KEY = "current_allocation_ratio"


def to_text(value):
    if isinstance(value, dict):
        return "\n".join(f"{channel}: {ratio}" for channel, ratio in value.items())
    return "\n".join(value) if isinstance(value, list) else value


def from_text(key, text):
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    if key == RATIO_KEY:
        return {channel.strip(): ratio.strip() for channel, _, ratio in (line.partition(":") for line in lines)}
    return lines if key in LIST_KEYS else text.strip()


def analyze(docs, terms, role):
    redacted, mapping, counts = redact_docs(docs, terms)
    try:
        result = extract(redacted, role)
    except ExtractionError as error:
        # 목록은 모델 없이 가져올 수 있으므로 살리고, 나머지는 담당자 직접 입력으로 넘긴다.
        blank = dict.fromkeys(("company_context", "task", "goal", "observed_pattern", "deliverable"), "")
        lists = {key: section_items(redacted, word) for key, word in SECTION_WORDS.items()}
        fields = to_quest_input({**blank, **lists, RATIO_KEY: []}, redacted, role)
        result = {
            "fields": fields,
            "candidates": [],
            "warnings": [f"자동 추출 실패, 빈 칸을 직접 입력하고 기밀 후보도 직접 확인하세요: {error}"],
            "stats": None,
        }
    state = st.session_state
    state.review = {**result, "mapping": mapping, "kinds": list(counts), "docs": redacted}
    state.hidden, state.hidden_kinds, state.approved, state.approval_lost = [], [], None, False
    state.manual_terms = ""
    state.question_source = None
    for key in LABELS:
        state[f"edit_{key}"] = to_text(result["fields"][key])
        state[f"drop_{key}"] = False
    # 놓치는 쪽이 더 위험하므로 후보는 가리기를 기본으로 두고 오탐만 담당자가 끈다.
    for i in range(len(result["candidates"])):
        state[f"hide_{i}"] = True


def hide_selected():
    state = st.session_state
    picked = [c for i, c in enumerate(state.review["candidates"]) if state.get(f"hide_{i}")]
    manual = [line.strip() for line in state.manual_terms.splitlines() if line.strip()]
    targets = sorted({c["text"] for c in picked} | set(manual), key=len, reverse=True)
    for key in LABELS:
        text = state[f"edit_{key}"]
        for target in targets:
            text = text.replace(target, "(비공개)")
        state[f"edit_{key}"] = text
    state.hidden = sorted({*state.hidden, *targets})
    kinds = [c["kind"] for c in picked] + (["직접 지정한 표현"] if manual else [])
    state.hidden_kinds = list(dict.fromkeys(state.hidden_kinds + kinds))
    state.manual_terms = ""


st.set_page_config(page_title="QuestQuest · 로컬 분석기", layout="wide")
st.title("기밀 검토와 내보내기")
st.caption("모든 처리는 이 PC에서만 이뤄집니다. 승인한 값만 quest_input.json으로 저장됩니다.")

terms = json.loads(TERMS_PATH.read_text(encoding="utf-8"))["terms"]
role = "마케팅"
if "folder" not in st.session_state:
    st.session_state.folder = str(DEFAULT_FOLDER)
    st.session_state.picked = []
folder = Path(st.text_input("노션 Markdown · 카카오톡 PC 대화 TXT 폴더", key="folder"))
st.caption("포함할 대화와 회의록만 별도 폴더에 넣으세요. 개인 자료는 동기화 폴더 밖에 보관하세요.")
files = input_files(folder) if folder.is_dir() else []
if not files:
    st.error("이 폴더에서 노션 Markdown 또는 카카오톡 TXT 파일을 찾지 못했습니다.")
    st.stop()
try:
    raw_docs = load_documents(files)
except ValueError as error:
    st.error("입력 파일 형식을 확인하세요." if isinstance(error, UnicodeError) else str(error))
    st.stop()
except OSError as error:
    st.error(f"문서를 읽지 못했습니다: {type(error).__name__}")
    st.stop()

# 목록 화면도 캡처되므로 파일 제목까지 가린 상태로 보여준다.
titles = [doc["source"] for doc in redact_docs(raw_docs, terms)[0]]
picked = st.multiselect("분석할 문서", list(range(len(raw_docs))), format_func=lambda i: titles[i], key="picked")
if st.button("분석 시작", key="start", type="primary", disabled=not picked):
    with st.spinner("로컬 모델로 분석 중입니다. 2분 안팎 걸립니다."):
        analyze([raw_docs[i] for i in picked], terms, role)

if "review" not in st.session_state:
    st.stop()

state = st.session_state
review = state.review
for warning in review["warnings"]:
    st.warning(warning)
if review["stats"]:
    st.caption(f"분석 {review['stats']['total_sec']}초, 모델 호출 {review['stats']['attempts']}회")

left, right = st.columns([3, 2])
current = {"role": review["fields"]["role"]}
dropped_labels, ratio_invalid = [], False
with left:
    st.subheader("추출 결과")
    st.caption("표시된 업무 내용과 오른쪽의 가린 문서를 대조한 뒤 승인하세요.")
    for key, label in LABELS.items():
        required = key in REQUIRED
        drop = st.checkbox(f"{label} 제외", key=f"drop_{key}", disabled=required)
        text = st.text_area(f"{label}{' (필수)' if required else ''}", key=f"edit_{key}", disabled=drop)
        empty = {} if key == RATIO_KEY else [] if key in LIST_KEYS else ""
        value = empty if drop else from_text(key, text)
        current[key] = value
        if drop:
            dropped_labels.append(label.split(" (")[0])
        if key == RATIO_KEY and any(not ratio for ratio in value.values()):
            ratio_invalid = True
            st.error("비율은 한 줄에 `채널: 50%` 형식으로 적어 주세요.")
        leaks = find_leaks({key: value}, review["mapping"], terms, state.hidden)
        if leaks:
            st.warning("내보내기 전에 고쳐야 합니다: " + ", ".join(kind for _, kind in leaks))

with right:
    st.subheader("기밀 후보")
    st.caption("자동 탐지는 고객사·인플루언서 이름을 놓칠 수 있습니다. 오른쪽 문서를 읽고 직접 추가하세요.")
    for i, candidate in enumerate(review["candidates"]):
        check, body = st.columns([1, 4])
        check.checkbox(candidate["kind"], key=f"hide_{i}")
        # 문서 글자를 마크다운으로 렌더링하면 외부 이미지 요청이 생길 수 있어 이스케이프한다.
        body.html(f'<mark style="background:#fff3a3">{html.escape(candidate["text"])}</mark>')
    st.text_area("직접 가릴 표현 (한 줄에 하나)", key="manual_terms")
    st.button("선택한 표현 가리기", key="hide", on_click=hide_selected)
    st.subheader("가린 문서")
    for doc in review["docs"]:
        with st.expander(doc["source"]):
            st.code(doc["text"], language=None, wrap_lines=True)

current["source_files"] = review["fields"]["source_files"]
current["excluded_by_reviewer"] = ", ".join(dict.fromkeys(
    review["kinds"] + state.hidden_kinds + [f"{label} 항목" for label in dropped_labels]
))

st.divider()
st.subheader("선택형 상황판단 문항")
st.caption("검토 중인 업무와 판단 기준으로 세 가지 행동을 제시하는 문제를 만듭니다. 정답과 해설을 확인한 뒤 승인하세요.")
question_invalid = False
if state.get("question_source") is not None and state.question_source != current:
    state.question_source = None
    st.info("업무 정보가 바뀌었습니다. 최신 내용으로 선택형 문항을 다시 만들 수 있습니다.")
if st.button("로컬 AI로 문항 생성", key="generate_question"):
    issues = find_leaks(current, review["mapping"], terms, state.hidden)
    if issues or missing_required(current):
        st.error("문항을 만들기 전에 필수 업무 정보와 가림 경고를 확인하세요.")
    else:
        try:
            with st.spinner("업무 기준을 바탕으로 선택지를 작성하고 있습니다."):
                draft = generate_question(current)
            if find_leaks({"quest_questions": [draft]}, review["mapping"], terms, state.hidden):
                raise ExtractionError("생성 문항에 가려야 할 표현이 있어 제외했습니다.")
            state.question_source = dict(current)
            state.question_include = True
            state.question_prompt, state.question_explanation = draft["prompt"], draft["explanation"]
            state.question_correct = draft["correct"]
            for i, option in enumerate(draft["options"]):
                state[f"question_option_{i}"] = option
        except ExtractionError as error:
            state.question_source = None
            st.warning(f"문항 생성 실패. 서술형 과제는 승인할 수 있습니다. {error}")

if state.get("question_source") is not None and st.checkbox("승인본에 선택형 문항 포함", key="question_include"):
    question = {
        "prompt": st.text_area("지원자에게 보여줄 상황과 질문", key="question_prompt", max_chars=320),
        "options": [st.text_input(f"선택지 {i+1}", key=f"question_option_{i}", max_chars=160) for i in range(3)],
        "correct": st.radio("정답", range(3), format_func=lambda i: f"선택지 {i+1}", key="question_correct", horizontal=True),
        "explanation": st.text_area("정답 해설", key="question_explanation", max_chars=320),
    }
    current["quest_questions"] = [question]
    question_invalid = bool(question_errors(question) or find_leaks(
        {"quest_questions": [question]}, review["mapping"], terms, state.hidden))
    if question_invalid:
        st.error("질문, 서로 다른 선택지 세 개, 해설을 확인하고 가려야 할 표현을 지워 주세요.")

if state.approved is not None and state.approved != current:
    # 되돌려도 다시 승인받도록 사본을 지운다.
    state.approved, state.approval_lost = None, True

st.divider()
is_approved = state.approved is not None
if is_approved:
    st.success("승인됨. 값을 고치면 승인이 풀립니다.")
elif state.approval_lost:
    st.warning("승인 후 값이 바뀌어 승인이 풀렸습니다. 다시 확인하고 승인하세요.")

approve_col, export_col = st.columns(2)
if approve_col.button("승인", key="approve", disabled=is_approved or ratio_invalid or question_invalid):
    state.approved, state.approval_lost = current, False
    st.rerun()
if export_col.button("내보내기", key="export", type="primary", disabled=not is_approved):
    try:
        path = export_quest_input(current, state.approved, review["mapping"], terms, state.hidden)
        st.success(f"저장했습니다: `{path}`")
    except ExportBlocked as error:
        st.error("저장을 막았습니다. " + "; ".join(error.problems))
    except OSError as error:
        st.error(f"파일을 저장하지 못했습니다: {type(error).__name__}")
