"""협업툴 내보내기를 공통 형식으로 읽는다. 노션 Markdown과 카카오톡 PC 대화 TXT를 지원한다."""
import re
from pathlib import Path

# 노션은 파일명 끝에 32자리 ID를 붙이는데, 제목으로 내보내면 내부 식별자가 새어 나간다.
_NOTION_ID = re.compile(r"\s+[0-9a-f]{32}$")
# 링크 대상에는 내부 경로와 페이지 ID가 URL 인코딩돼 있어 민감값 정규식을 비켜 간다.
_IMAGE = re.compile(r"!\[[^\]]*\]\((?:[^()]|\([^()]*\))*\)")
_LINK = re.compile(r"\[([^\]]*)\]\((?:[^()]|\([^()]*\))*\)")


def _meta(text, key):
    found = re.search(rf"^{key}\s*:\s*(.+)$", text, re.M)
    return found.group(1).strip() if found else ""


def load_notion(paths):
    files = []
    for path in map(Path, paths):
        files += sorted(path.rglob("*.md")) if path.is_dir() else [path]
    docs = []
    for file in files:
        # 내보내기 도구에 따라 BOM이 붙을 수 있어 utf-8-sig로 읽는다.
        text = file.read_text(encoding="utf-8-sig")
        text = _LINK.sub(r"\1", _IMAGE.sub("", text))
        docs.append({
            "source": _NOTION_ID.sub("", file.stem),
            "tool": "notion",
            "author": _meta(text, "작성자"),
            "date": _meta(text, "날짜"),
            "text": text,
        })
    return docs


KAKAO_MESSAGE = re.compile(r"^\[([^\]\n]+)\]\s+\[(?:(?:오전|오후|AM|PM)\s*)?\d{1,2}:\d{2}\]\s?(.*)$")
_KAKAO_DATE = re.compile(r"^-+\s*\d{4}년 .+?-+$")


def input_files(folder):
    folder = Path(folder)
    return sorted(p for p in folder.rglob("*") if p.is_file() and p.suffix.lower() in (".md", ".txt"))


def load_documents(paths):
    docs = []
    for path in map(Path, paths):
        if path.is_dir():
            docs.extend(load_documents(input_files(path)))
            continue
        if path.suffix.lower() == ".md":
            docs.extend(load_notion([path]))
            continue
        if path.suffix.lower() != ".txt":
            raise ValueError("노션 Markdown과 카카오톡 PC 대화 TXT 파일을 선택하세요.")
        raw = path.read_bytes()
        text = raw.decode("utf-16" if raw.startswith((b"\xff\xfe", b"\xfe\xff")) else "utf-8-sig")
        lines = []
        for line in text.splitlines():
            if KAKAO_MESSAGE.match(line) or (lines and not _KAKAO_DATE.match(line)):
                lines.append(line)
        if not lines:
            raise ValueError("카카오톡 PC 대화에서 [보낸 사람] [오전/오후 시:분] 형식 메시지를 찾지 못했습니다.")
        # 단톡방 제목과 파일 이름에 있는 개인 정보는 분석·승인 파일에 전달하지 않는다.
        docs.append({"source": "단체 대화", "tool": "kakao", "author": "", "date": "", "text": "\n".join(lines)})
    return docs
