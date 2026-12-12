"""Deterministic similarity signals for generated benchmark items."""

import ast
import io
import keyword
import re
import tokenize
import unicodedata
from difflib import SequenceMatcher
from pathlib import Path


GENERIC_WORDS_PATH = (
    Path(__file__).resolve().parents[1]
    / "static"
    / "benchmark-similarity-stopwords.txt"
)


def normalize_text(value):
    """Return case-folded Unicode text containing normalized word spacing."""
    value = unicodedata.normalize("NFKC", str(value or "")).casefold()
    return " ".join(re.findall(r"\w+", value, flags=re.UNICODE))


def _jaccard(left, right):
    if not left or not right:
        return 0.0
    return len(left & right) / len(left | right)


def text_similarity(left, right):
    """Return sequence, token, n-gram, and combined text similarity."""
    left_normalized = normalize_text(left)
    right_normalized = normalize_text(right)
    if not left_normalized or not right_normalized:
        return {
            "sequence": 0.0,
            "token_jaccard": 0.0,
            "char_ngram_jaccard": 0.0,
            "score": 0.0,
        }
    sequence = SequenceMatcher(
        None,
        left_normalized,
        right_normalized,
    ).ratio()
    token_jaccard = _jaccard(
        set(left_normalized.split()),
        set(right_normalized.split()),
    )

    def ngrams(value, size=3):
        compact = value.replace(" ", "_")
        if len(compact) < size:
            return {compact}
        return {
            compact[index:index + size]
            for index in range(len(compact) - size + 1)
        }

    char_ngram_jaccard = _jaccard(
        ngrams(left_normalized),
        ngrams(right_normalized),
    )
    return {
        "sequence": sequence,
        "token_jaccard": token_jaccard,
        "char_ngram_jaccard": char_ngram_jaccard,
        "score": max(sequence, token_jaccard, char_ngram_jaccard),
    }


def _generic_words():
    """Load generic benchmark-request words used only for intent matching."""
    try:
        lines = GENERIC_WORDS_PATH.read_text(encoding="utf-8").splitlines()
    except OSError:
        return frozenset()
    return frozenset(
        line.strip().casefold()
        for line in lines
        if line.strip() and not line.lstrip().startswith("#")
    )


def intent_similarity(left, right):
    """Compare task intent after removing configurable generic wording."""
    generic_words = _generic_words()

    def meaningful_tokens(value):
        return [
            token
            for token in normalize_text(value).split()
            if token not in generic_words
        ]

    left_tokens = meaningful_tokens(left)
    right_tokens = meaningful_tokens(right)
    left_intent = " ".join(left_tokens)
    right_intent = " ".join(right_tokens)
    profile = text_similarity(left_intent, right_intent)
    left_set = set(left_tokens)
    right_set = set(right_tokens)
    token_containment = (
        len(left_set & right_set) / min(len(left_set), len(right_set))
        if left_set and right_set
        else 0.0
    )
    token_similarity = (
        profile["token_jaccard"] + token_containment
    ) / 2
    supported_token_similarity = (
        profile["sequence"] + token_similarity
    ) / 2
    profile["token_containment"] = token_containment
    profile["token_similarity"] = token_similarity
    profile["score"] = max(
        profile["sequence"],
        profile["char_ngram_jaccard"],
        supported_token_similarity,
    )
    return profile


def request_fingerprint(value):
    """Return a stable local fingerprint for exact request deduplication."""
    return normalize_text(value)


def _code_text(value):
    text = str(value or "").strip()
    fenced = re.fullmatch(
        r"```(?:python|py)?\s*\n?(.*?)\n?```",
        text,
        flags=re.IGNORECASE | re.DOTALL,
    )
    return fenced.group(1).strip() if fenced else text


class _AstNormalizer(ast.NodeTransformer):
    """Remove identifiers and literal values while preserving Python structure."""

    def __init__(self):
        self.identifiers = {}

    def _identifier(self, value):
        if value not in self.identifiers:
            self.identifiers[value] = f"ID{len(self.identifiers) + 1}"
        return self.identifiers[value]

    def visit_Name(self, node):
        node.id = self._identifier(node.id)
        return self.generic_visit(node)

    def visit_arg(self, node):
        node.arg = self._identifier(node.arg)
        return self.generic_visit(node)

    def visit_FunctionDef(self, node):
        node.name = "FUNCTION"
        return self.generic_visit(node)

    def visit_AsyncFunctionDef(self, node):
        node.name = "FUNCTION"
        return self.generic_visit(node)

    def visit_ClassDef(self, node):
        node.name = "CLASS"
        return self.generic_visit(node)

def _ast_fingerprint(value):
    try:
        tree = ast.parse(_code_text(value))
    except (SyntaxError, TypeError, ValueError):
        return ""
    normalized = _AstNormalizer().visit(tree)
    ast.fix_missing_locations(normalized)
    return ast.dump(
        normalized,
        annotate_fields=False,
        include_attributes=False,
    )


def _code_tokens(value):
    try:
        generated = tokenize.generate_tokens(
            io.StringIO(_code_text(value)).readline
        )
        tokens = []
        ignored = {
            tokenize.ENCODING,
            tokenize.ENDMARKER,
            tokenize.INDENT,
            tokenize.DEDENT,
            tokenize.NEWLINE,
            tokenize.NL,
            tokenize.COMMENT,
        }
        identifiers = {}

        def identifier(value):
            if value not in identifiers:
                identifiers[value] = f"ID{len(identifiers) + 1}"
            return identifiers[value]

        for token in generated:
            if token.type in ignored:
                continue
            if token.type == tokenize.NAME:
                normalized = (
                    token.string
                    if keyword.iskeyword(token.string)
                    else identifier(token.string)
                )
                tokens.append(normalized)
            elif token.type == tokenize.NUMBER:
                tokens.append(token.string)
            elif token.type == tokenize.STRING:
                tokens.append(token.string)
            else:
                tokens.append(token.string)
        return " ".join(tokens)
    except (IndentationError, SyntaxError, tokenize.TokenError):
        return ""


def code_similarity(left, right):
    """Compare normalized Python tokens and AST structure without execution."""
    token_profile = text_similarity(_code_tokens(left), _code_tokens(right))
    token_score = (
        (0.7 * token_profile["sequence"])
        + (0.3 * token_profile["char_ngram_jaccard"])
    )
    left_ast = _ast_fingerprint(left)
    right_ast = _ast_fingerprint(right)
    ast_score = (
        SequenceMatcher(None, left_ast, right_ast).ratio()
        if left_ast and right_ast
        else 0.0
    )
    score = (
        (0.65 * ast_score) + (0.35 * token_score)
        if left_ast and right_ast
        else token_score
    )
    return {
        "tokens": token_score,
        "ast": ast_score,
        "score": score,
    }


def looks_like_source_code(value):
    """Return whether a reference looks like source code, even if malformed."""
    raw = str(value or "").strip()
    if not raw:
        return False
    if re.match(r"^```(?:\w+)?\s*", raw):
        return True
    text = _code_text(raw)
    if re.fullmatch(r"[OΘΩ]\s*\([^\n]*\)", text, re.IGNORECASE):
        return False
    if re.search(r"</?[A-Za-z][^>]*>", text):
        return True
    if re.search(r"[A-Za-z_][\w.#-]*\s*\{[^{}]*:[^{}]*\}", text, re.S):
        return True
    if re.search(r"\b[A-Za-z_]\w*\s*=\s*(?!=)", text):
        return True
    if re.search(r"[{};]|=>|::", text):
        return True
    statement = re.compile(
        r"(?m)^\s*(?:(?:async\s+)?def\s+\w+|class\s+\w+|"
        r"from\s+\S+\s+import\s+|import\s+\S+|"
        r"(?:if|for|while|match)\b[^\n]*:|"
        r"(?:const|enum|fn|function|impl|let|package|private|protected|"
        r"public|static|struct|use|var)\b)"
    )
    if statement.search(text):
        return True
    if re.search(r"\b[A-Za-z_]\w*!\s*\(", text):
        return True
    try:
        tree = ast.parse(text)
    except (SyntaxError, TypeError, ValueError):
        return False
    if len(tree.body) != 1 or not isinstance(tree.body[0], ast.Expr):
        return bool(tree.body)
    return isinstance(
        tree.body[0].value,
        (
            ast.Await,
            ast.Call,
            ast.DictComp,
            ast.GeneratorExp,
            ast.Lambda,
            ast.ListComp,
            ast.NamedExpr,
            ast.SetComp,
        ),
    )


def _reference_variants(item):
    values = [item.get("response")]
    accepted = item.get("accepted_answers")
    if isinstance(accepted, list):
        values.extend(accepted)
    return [str(value) for value in values if str(value or "").strip()]


def _maximum_pair_similarity(left_values, right_values, comparer):
    scores = [
        comparer(left, right)["score"]
        for left in left_values
        for right in right_values
    ]
    return max(scores, default=0.0)


def _maximum_pair_profile(left_values, right_values, comparer):
    profiles = [
        comparer(left, right)
        for left in left_values
        for right in right_values
    ]
    return max(profiles, key=lambda profile: profile["score"], default=None)


def _substantive_references(values):
    return [
        value
        for value in values
        if len(normalize_text(value).split()) >= 4
        or len(str(value).strip()) >= 32
    ]


def _source_code_references(values):
    return [
        value
        for value in values
        if len(_code_tokens(value).split()) >= 6
        and looks_like_source_code(value)
    ]


def item_similarity(candidate, previous):
    """Return a type-aware deterministic similarity profile for two items."""
    request = intent_similarity(
        candidate.get("request"),
        previous.get("request"),
    )
    candidate_references = _reference_variants(candidate)
    previous_references = _reference_variants(previous)
    reference_score = _maximum_pair_similarity(
        candidate_references,
        previous_references,
        text_similarity,
    )
    substantive_reference_score = _maximum_pair_similarity(
        _substantive_references(candidate_references),
        _substantive_references(previous_references),
        text_similarity,
    )
    key_point_score = text_similarity(
        " ".join(candidate.get("key_points") or []),
        " ".join(previous.get("key_points") or []),
    )["score"]
    answer_type = str(candidate.get("answer_type") or "").casefold()
    code_score = 0.0
    code_tokens = 0.0
    code_ast = 0.0
    if answer_type == "code":
        code_profile = _maximum_pair_profile(
            _source_code_references(candidate_references),
            _source_code_references(previous_references),
            code_similarity,
        )
        if code_profile:
            code_score = code_profile["score"]
            code_tokens = code_profile["tokens"]
            code_ast = code_profile["ast"]
        combined = max(
            request["score"],
            (0.25 * key_point_score) + (0.75 * request["score"]),
            (0.55 * code_score) + (0.45 * request["score"]),
        )
    elif answer_type == "open":
        combined = max(
            request["score"],
            (0.35 * substantive_reference_score)
            + (0.65 * request["score"]),
            (0.25 * key_point_score) + (0.75 * request["score"]),
        )
    else:
        combined = max(
            request["score"],
            (0.15 * reference_score) + (0.85 * request["score"]),
            (0.20 * key_point_score) + (0.80 * request["score"]),
        )
    return {
        "score": min(1.0, combined),
        "request": request["score"],
        "request_sequence": request["sequence"],
        "request_token_jaccard": request["token_jaccard"],
        "request_token_containment": request["token_containment"],
        "request_token_similarity": request["token_similarity"],
        "request_char_ngram_jaccard": request["char_ngram_jaccard"],
        "reference": reference_score,
        "reference_substantive": substantive_reference_score,
        "key_points": key_point_score,
        "code": code_score,
        "code_tokens": code_tokens,
        "code_ast": code_ast,
    }


def closest_item(candidate, previous_items):
    """Return the previous item with the highest composite similarity."""
    closest = None
    closest_profile = None
    for previous in previous_items or []:
        if not isinstance(previous, dict):
            previous = {
                "request": previous,
                "answer_type": candidate.get("answer_type"),
            }
        profile = item_similarity(candidate, previous)
        if closest_profile is None or profile["score"] >= closest_profile["score"]:
            closest = previous
            closest_profile = profile
    return closest, closest_profile
