"""Deterministic benchmark-answer evaluation workflows."""

import ast
import copy
import hashlib
import json
import re
import unicodedata
from collections import Counter
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from difflib import SequenceMatcher

from models.benchmark_metadata import BENCHMARK_METADATA
from services.benchmark_documents import BENCHMARK_ITEMS_KEY, BenchmarkRepository
from services.benchmark_evaluation_routing import (
    PYTHON_EXACT,
    PYTHON_NUMERIC,
    PYTHON_OPEN_SHORT,
    evaluation_branch,
)


SCORER_VERSION = "deterministic-v1.12"
EXACT_METHOD = "exact.token_match"
EXACT_FUZZY_METHOD = "exact.difflib"
EXACT_LITERAL_METHOD = "exact.structured_literal"
EXACT_NUMERIC_METHOD = "exact.numeric_value"
EXACT_CSS_GRID_METHOD = "exact.css_grid_areas"
EXACT_RATIO_METHOD = "exact.numeric_ratio"
EXACT_FORMULA_METHOD = "exact.math_formula"
NUMERIC_METHOD = "numeric.tolerance"
LEXICAL_METHOD = "lexical_fallback"
SHORT_STRUCTURED_METHOD = "open.structured_sequence"
SHORT_TEXT_METHOD = "open.short_text"
NEGATIONS = {
    "not",
    "no",
    "never",
    "isn",
    "aren",
    "wasn",
    "weren",
    "don",
    "doesn",
    "didn",
    "cannot",
    "neither",
    "nor",
}
CONTEXT_STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "in",
    "is", "it", "of", "on", "or", "that", "the", "their", "they",
    "this", "to", "was", "were", "what", "when", "with", "purpose",
    "purposes",
}


def deterministic_scoring_method(method):
    """Return the persisted public label for a deterministic scorer."""
    if method == EXACT_FUZZY_METHOD:
        return "difflib"
    if method in {EXACT_METHOD, EXACT_FORMULA_METHOD}:
        return "regex"
    return "raw_python"


def apply_evaluation_result(answer, result, scoring_method, review_reason=None):
    """Persist a numeric score while retaining advisory review metadata."""
    status = result.get("status", "scored")
    answer["scoring_method"] = scoring_method
    answer["evaluation_status"] = status
    score = result.get("score")
    if score is None:
        score = result.get("provisional_score")
    if score is None:
        score = 0.0
    answer["score"] = int(
        Decimal(str(score)).quantize(Decimal("1"), rounding=ROUND_HALF_UP)
    )
    answer.pop("provisional_score", None)
    if status == "needs_review":
        reason = review_reason or result.get("review_reason") or result.get("flag")
        if reason:
            answer["review_reason"] = reason
        else:
            answer.pop("review_reason", None)
        return
    answer.pop("review_reason", None)


REFUSAL_PHRASES = {
    "i cannot",
    "i can't",
    "i am unable",
    "i'm unable",
    "i don't know",
    "i do not know",
    "as an ai",
    "cannot answer",
}
NUMBER_PATTERN = r"(?<![A-Za-z_\d.])-?\d+(?:\.\d+)?(?:e[+-]?\d+)?"
COMPLETE_THINK_PATTERN = re.compile(r"<think>.*?</think>", re.I | re.S)
OPEN_THINK_PATTERN = re.compile(r"<think>", re.I)
CLOSING_THINK_PREFIX_PATTERN = re.compile(r"^.*?</think>", re.I | re.S)
FINAL_ANSWER_PATTERN = re.compile(r"final answer\s*[:：]\s*", re.I)
WORD_ALTERNATIVE_PATTERN = re.compile(r"\bor\b", re.I)
SLASH_ALTERNATIVE_PATTERN = re.compile(r"\s+/\s+")
NUMERIC_PATTERN = re.compile(
    r"(?<![A-Za-z_\d.^])-?(?:\d{1,3}(?:,\d{3})+|\d+)"
    r"(?:\.\d+)?(?:e[+-]?\d+)?(?:\s*/\s*-?\d+)?%?",
    re.I,
)
UNIT_GROUPS = {
    "m/s2": {
        "m/s2",
        "m/s^2",
        "m/s²",
        "meter per second squared",
        "meters per second squared",
        "metre per second squared",
        "metres per second squared",
    },
    "km/h": {"km/h", "kph"},
    "celsius": {"°c", "celsius"},
    "%": {"%"},
}
EXACT_FUZZY_MINIMUMS = {
    "single_token": 0.90,
    "short_text": 0.90,
    "medium_text": 0.90,
    "long_text": 0.90,
}
for _si_unit in (
    "m", "cm", "mm", "km", "g", "kg", "s", "ms", "hz", "khz",
    "mhz", "ghz", "v", "a", "w", "j", "n", "pa",
):
    UNIT_GROUPS[_si_unit] = {_si_unit}


def _canonical_json(value):
    return json.dumps(
        value,
        ensure_ascii=False,
        separators=(",", ":"),
        sort_keys=True,
    )


def _sha256(value):
    if not isinstance(value, str):
        value = _canonical_json(value)
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _clean_answer(raw_answer):
    text = COMPLETE_THINK_PATTERN.sub("", raw_answer)
    flag = None
    unfinished = OPEN_THINK_PATTERN.search(text)
    if unfinished:
        text = text[: unfinished.start()]
        flag = "unfinished_think"
    text = CLOSING_THINK_PREFIX_PATTERN.sub("", text).strip()

    final_markers = list(FINAL_ANSWER_PATTERN.finditer(text))
    tag_found = bool(final_markers)
    if final_markers:
        text = text[final_markers[-1].end() :].strip()
    return text, tag_found, flag


def _normalize(text):
    text = unicodedata.normalize("NFKC", text).casefold().replace("\u2212", "-")
    text = re.sub(r"\\boxed\s*\{([^{}]*)\}", r"\1", text)
    text = re.sub(r"[*_`$\\]", " ", text)
    text = re.sub(r"\s*=\s*", " = ", text)
    text = re.sub(r"[^\w\s.=/+\-%^]", " ", text)
    return re.sub(r"\s+", " ", text).strip(" .")


def _tokens(text):
    return re.findall(
        rf"{NUMBER_PATTERN}|\d+(?:\.\d+)?|[^\W\d_]+",
        _normalize(text),
    )


def _strip_assignment(text):
    return re.sub(r"^\s*[A-Za-z]\w*\s*=\s*", "", text)


def _looks_like_formula(text):
    if re.search(r"[=^√±]|\\(?:frac|sqrt|pm)\b", text, re.I):
        return True
    if not re.fullmatch(r"[\s\dA-Za-z_().+\-*/%^]+", text):
        return False
    return len(re.findall(r"[A-Za-z]{2,}", text)) <= 1


def _split_competing_answers(text):
    alternatives = []
    for word_part in WORD_ALTERNATIVE_PATTERN.split(text):
        slash_parts = (
            [word_part]
            if _looks_like_formula(word_part)
            else SLASH_ALTERNATIVE_PATTERN.split(word_part)
        )
        alternatives.extend(part.strip() for part in slash_parts if part.strip())
    return alternatives


def _token_f1(reference, answer):
    reference_tokens = _tokens(reference)
    answer_tokens = _tokens(answer)
    if not reference_tokens or not answer_tokens:
        return 0.0
    overlap = sum(
        (Counter(reference_tokens) & Counter(answer_tokens)).values()
    )
    if overlap == 0:
        return 0.0
    precision = overlap / len(answer_tokens)
    recall = overlap / len(reference_tokens)
    return 2 * precision * recall / (precision + recall)


def _match_exact_candidate(answer, candidates):
    answer_tokens = _tokens(_strip_assignment(answer))
    for candidate in candidates:
        candidate_tokens = _tokens(_strip_assignment(candidate))
        if not candidate_tokens:
            continue
        width = len(candidate_tokens)
        for index in range(len(answer_tokens) - width + 1):
            if answer_tokens[index : index + width] != candidate_tokens:
                continue
            preceding = answer_tokens[max(0, index - 3) : index]
            if any(token in NEGATIONS for token in preceding):
                continue
            return candidate
    return None


def _match_full_exact_candidate(answer, candidates):
    """Match a complete candidate before applying specialized parsers."""
    normalized_answer = _normalize(_strip_assignment(answer))
    if not normalized_answer:
        return None
    for candidate in candidates:
        normalized_candidate = _normalize(_strip_assignment(candidate))
        if normalized_candidate and normalized_answer == normalized_candidate:
            return candidate
    return None


def _has_negated_candidate(answer, candidates):
    answer_tokens = _tokens(_strip_assignment(answer))
    for candidate in candidates:
        candidate_tokens = _tokens(_strip_assignment(candidate))
        if not candidate_tokens:
            continue
        width = len(candidate_tokens)
        for index in range(len(answer_tokens) - width + 1):
            if answer_tokens[index : index + width] != candidate_tokens:
                continue
            preceding = answer_tokens[max(0, index - 3) : index]
            if any(token in NEGATIONS for token in preceding):
                return True
    return False


def _has_conflicting_qualifier(answer, candidates):
    answer_tokens = set(_tokens(answer))
    candidate_tokens = set().union(*(
        set(_tokens(candidate)) for candidate in candidates
    ))
    if bool(answer_tokens & NEGATIONS) != bool(candidate_tokens & NEGATIONS):
        return True
    normalized_answer = _normalize(answer)
    normalized_candidates = " ".join(_normalize(value) for value in candidates)
    qualifiers = ("not guaranteed", "can vary", "may vary", "depends on")
    return any(
        phrase in normalized_answer and phrase not in normalized_candidates
        for phrase in qualifiers
    )


def _stemmed_content_tokens(text):
    """Return lightweight English content stems for contextual matching."""
    stems = []
    for token in _tokens(text):
        if token in CONTEXT_STOPWORDS or token in NEGATIONS or len(token) <= 1:
            continue
        if token.endswith("ies") and len(token) > 4:
            token = token[:-3] + "y"
        elif token.endswith("ing") and len(token) > 5:
            token = token[:-3]
        elif token.endswith("ed") and len(token) > 4:
            token = token[:-2]
        elif token.endswith("s") and len(token) > 3:
            token = token[:-1]
        stems.append(token)
    return stems


def _contextual_concise_match(answer, candidates, _request):
    """Match concise claims and short accepted phrases within longer prose."""
    answer_terms = set(_stemmed_content_tokens(answer))
    if len(answer_terms) < 2:
        return None
    for candidate in candidates:
        if _negation_parity(answer) != _negation_parity(candidate):
            continue
        candidate_terms = set(_stemmed_content_tokens(candidate))
        shared_terms = answer_terms & candidate_terms
        if len(shared_terms) < 2:
            continue
        concise_answer_match = (
            len(answer_terms) <= 4
            and answer_terms.issubset(candidate_terms)
        )
        accepted_phrase_match = (
            2 <= len(candidate_terms) <= 5
            and candidate_terms.issubset(answer_terms)
        )
        if concise_answer_match or accepted_phrase_match:
            return candidate
    return None


def _expanded_exact_requires_review(answer, candidates):
    """Return whether extra exact-answer prose changes or hedges the claim."""
    if _has_conflicting_qualifier(answer, candidates):
        return True
    return bool(
        re.search(
            r"\b(?:maybe|perhaps|possibly|probably|might|uncertain|unsure)\b",
            answer,
            re.IGNORECASE,
        )
    )


def _fuzzy_length_class(candidate):
    if not re.search(r"\s", _normalize(candidate)):
        return "single_token"
    token_count = len(_tokens(candidate))
    if token_count <= 1:
        return "single_token"
    if token_count <= 4:
        return "short_text"
    if token_count <= 8:
        return "medium_text"
    return "long_text"


def _difflib_comparison(answer, candidate):
    normalized_answer = _normalize(_strip_assignment(answer))
    normalized_candidate = _normalize(_strip_assignment(candidate))
    character_ratio = SequenceMatcher(
        None, normalized_answer, normalized_candidate
    ).ratio()
    token_ratio = SequenceMatcher(
        None, _tokens(answer), _tokens(candidate)
    ).ratio()
    length_class = _fuzzy_length_class(candidate)
    return {
        "candidate": candidate,
        "ratio": max(character_ratio, token_ratio),
        "character_ratio": character_ratio,
        "token_ratio": token_ratio,
        "length_class": length_class,
        "minimum_ratio": EXACT_FUZZY_MINIMUMS[length_class],
    }


def _best_difflib_match(answer, candidates):
    comparisons = [
        _difflib_comparison(answer, candidate) for candidate in candidates
    ]
    eligible = [
        comparison for comparison in comparisons
        if comparison["ratio"] >= comparison["minimum_ratio"]
    ]
    return (
        max(eligible, key=lambda comparison: comparison["ratio"])
        if eligible else None,
        max(comparisons, key=lambda comparison: comparison["ratio"]),
    )


def _parse_structured_literal(text):
    candidate = _strip_assignment(text).strip()
    bracketed = (
        len(candidate) >= 2
        and (candidate[0], candidate[-1]) in {
            ("[", "]"), ("(", ")"), ("{", "}"),
        }
    ) or candidate == "set()"
    if not bracketed:
        return None
    try:
        value = ast.literal_eval(candidate)
    except (SyntaxError, ValueError):
        return None
    if not isinstance(value, (list, tuple, dict, set, frozenset)):
        return None
    return value


def _structured_literals(text):
    """Extract ordered Python-style collection literals from compact text."""
    if not isinstance(text, str):
        return []
    values = []
    for match in re.finditer(
        r"\[[^\[\]\r\n]*\]|\([^()\r\n]*\)|\{[^{}\r\n]*\}",
        text,
    ):
        value = _parse_structured_literal(match.group())
        if value is not None:
            values.append(value)
    return values


def _ordered_match_count(expected, actual):
    """Return the longest ordered match count for two literal sequences."""
    rows = len(expected) + 1
    columns = len(actual) + 1
    lengths = [[0] * columns for _ in range(rows)]
    for expected_index in range(1, rows):
        for actual_index in range(1, columns):
            if expected[expected_index - 1] == actual[actual_index - 1]:
                lengths[expected_index][actual_index] = (
                    lengths[expected_index - 1][actual_index - 1] + 1
                )
            else:
                lengths[expected_index][actual_index] = max(
                    lengths[expected_index - 1][actual_index],
                    lengths[expected_index][actual_index - 1],
                )
    return lengths[-1][-1]


def score_short_open_answer(
    reference,
    answer,
    accepted_answers=(),
    key_points=(),
):
    """Score a compact open answer against every supplied reference source."""
    cleaned, clean_flag, terminal = _clean_model_answer(
        answer, SHORT_TEXT_METHOD
    )
    if terminal:
        return terminal
    candidates = [reference]
    candidates.extend(accepted_answers if isinstance(accepted_answers, list) else [])
    candidates = [
        candidate
        for candidate in candidates
        if isinstance(candidate, str) and candidate.strip()
    ]
    expected_sequences = [
        sequence
        for sequence in (_structured_literals(candidate) for candidate in candidates)
        if sequence
    ]
    actual_sequence = _structured_literals(cleaned)
    if expected_sequences and actual_sequence:
        scores = [
            100 * _ordered_match_count(expected, actual_sequence) / len(expected)
            for expected in expected_sequences
        ]
        score = max(scores)
        return _base_result(
            SHORT_STRUCTURED_METHOD,
            score,
            flag=clean_flag,
            evidence={
                "actual_literals": actual_sequence,
                "expected_literals": expected_sequences,
            },
        )

    all_references = [*candidates]
    if isinstance(key_points, list):
        all_references.extend(
            point for point in key_points
            if isinstance(point, str) and point.strip()
        )
    comparisons = []
    answer_negated = _negation_parity(cleaned)
    for candidate in all_references:
        negation_mismatch = _negation_parity(candidate) != answer_negated
        fuzzy = _difflib_comparison(cleaned, candidate)
        token_f1 = _token_f1(candidate, cleaned)
        score = 0.0 if negation_mismatch else 100 * max(
            fuzzy["ratio"], token_f1
        )
        comparisons.append(
            {
                **fuzzy,
                "token_f1": token_f1,
                "negation_mismatch": negation_mismatch,
                "score": score,
            }
        )
    best = max(comparisons, key=lambda row: row["score"], default=None)
    score = best["score"] if best else 0.0
    return _base_result(
        SHORT_TEXT_METHOD,
        score,
        "needs_review" if 0 < score < 100 else "scored",
        best["ratio"] if best else 0.0,
        clean_flag,
        {"best_reference": best, "reference_count": len(all_references)},
    )


def _same_structured_literal(left, right):
    if type(left) is not type(right):
        return False
    if isinstance(left, dict):
        if left.keys() != right.keys():
            return False
        return all(
            _same_structured_literal(left[key], right[key])
            if isinstance(left[key], (list, tuple, dict, set, frozenset))
            else type(left[key]) is type(right[key]) and left[key] == right[key]
            for key in left
        )
    if isinstance(left, (list, tuple)):
        if len(left) != len(right):
            return False
        return all(
            _same_structured_literal(a, b)
            if isinstance(a, (list, tuple, dict, set, frozenset))
            else type(a) is type(b) and a == b
            for a, b in zip(left, right)
        )
    return left == right


def _score_structured_literal(answer, candidates):
    parsed_candidates = [
        (candidate, _parse_structured_literal(candidate))
        for candidate in candidates
    ]
    parsed_candidates = [
        pair for pair in parsed_candidates if pair[1] is not None
    ]
    if not parsed_candidates:
        return None
    parsed_answer = _parse_structured_literal(answer)
    if parsed_answer is None:
        return None
    matched = next(
        (
            candidate for candidate, parsed in parsed_candidates
            if _same_structured_literal(parsed_answer, parsed)
        ),
        None,
    )
    return {
        "score": 100 if matched is not None else 0,
        "status": "scored",
        "confidence": 1.0,
        "method": EXACT_LITERAL_METHOD,
        "matched": matched,
        "parsed_type": type(parsed_answer).__name__,
    }


RATIO_PATTERN = re.compile(
    r"(?<![\d.])(-?\d+(?:\.\d+)?)\s*:\s*(-?\d+(?:\.\d+)?)(?![\d.])"
)
FORMULA_MARKER_PATTERN = re.compile(
    r"(?:=|\^|√|±|\\(?:pi|sqrt|pm|frac)\b|π|[+*/])",
    re.I,
)


def _numeric_ratios(text):
    ratios = []
    for match in RATIO_PATTERN.finditer(unicodedata.normalize("NFKC", text)):
        left = _parse_decimal(match.group(1))
        right = _parse_decimal(match.group(2))
        if left is not None and right is not None:
            ratios.append((left, right))
    return ratios


def _score_numeric_ratio(answer, candidates):
    expected = {
        ratio
        for candidate in candidates
        for ratio in _numeric_ratios(candidate)
    }
    if not expected:
        return None
    observed = set(_numeric_ratios(answer))
    if not observed:
        return None
    matching = observed & expected
    if len(observed) > 1 and matching:
        return {
            "score": None,
            "status": "needs_review",
            "confidence": 0.0,
            "method": EXACT_RATIO_METHOD,
            "flag": "ambiguous",
            "ratios": [list(map(str, ratio)) for ratio in sorted(observed)],
        }
    return {
        "score": 100 if len(observed) == 1 and matching else 0,
        "status": "scored",
        "confidence": 1.0,
        "method": EXACT_RATIO_METHOD,
        "flag": None,
        "ratios": [list(map(str, ratio)) for ratio in sorted(observed)],
        "reference_ratios": [
            list(map(str, ratio)) for ratio in sorted(expected)
        ],
    }


def _canonical_math_formula(text):
    raw_value = _strip_assignment(text).replace("²", "^2").replace("³", "^3")
    value = unicodedata.normalize("NFKC", raw_value).strip()
    if not FORMULA_MARKER_PATTERN.search(value):
        return None
    value = value.casefold().replace("−", "-")
    value = re.sub(r"\\(?:left|right)\b", "", value)
    value = re.sub(r"(?:\\pm|±)", "+/-", value)
    value = re.sub(r"(?:\\pi|π)\s*(?=[a-z])", "pi*", value)
    value = re.sub(r"(?:\\pi|π)", "pi", value)
    value = re.sub(r"\bpi\s+(?=[a-z])", "pi*", value)
    previous = None
    while value != previous:
        previous = value
        value = re.sub(r"\\sqrt\s*\{([^{}]*)\}", r"sqrt(\1)", value)
    value = re.sub(r"(?:\\sqrt|√)\s*", "sqrt", value)
    value = value.replace("{", "(").replace("}", ")")
    value = re.sub(r"\s+", "", value)

    def split_variables(match):
        word = match.group()
        if word in {"pi", "sqrt"}:
            return word
        return "*".join(word)

    value = re.sub(r"[a-z]+", split_variables, value)
    value = re.sub(r"(?<=\d)(?=[a-z(])", "*", value)
    value = re.sub(r"(?<=\))(?=[a-z\d(])", "*", value)
    value = re.sub(r"(?<=[a-z])(?=\()", "*", value)
    value = value.replace("sqrt*(", "sqrt(")
    denominator = re.search(r"/\(([^()]+)\)$", value)
    if denominator:
        value = value[: denominator.start()] + "/" + denominator.group(1)
    return value


def _score_math_formula(answer, candidates):
    canonical_candidates = [
        (candidate, _canonical_math_formula(candidate))
        for candidate in candidates
    ]
    canonical_candidates = [
        pair for pair in canonical_candidates if pair[1] is not None
    ]
    if not canonical_candidates:
        return None
    canonical_answer = _canonical_math_formula(answer)
    if canonical_answer is None:
        return None
    matched = next(
        (
            candidate
            for candidate, canonical in canonical_candidates
            if canonical == canonical_answer
        ),
        None,
    )
    return {
        "score": 100 if matched is not None else 0,
        "status": "scored",
        "confidence": 1.0,
        "method": EXACT_FORMULA_METHOD,
        "flag": None,
        "matched": matched,
        "canonical_answer": canonical_answer,
        "canonical_references": [
            canonical for _candidate, canonical in canonical_candidates
        ],
    }


def _parse_css_grid_rows(text):
    value = unicodedata.normalize("NFKC", text).strip()
    declaration = re.search(r"\bgrid-template-areas\s*:\s*", value, re.I)
    has_declaration = declaration is not None
    if declaration:
        value = value[declaration.end() :]
    quoted = [
        match.group(2)
        for match in re.finditer(r"([\"'])(.*?)\1", value, re.S)
    ]
    if quoted:
        parts = []
        for quoted_part in quoted:
            parts.extend(quoted_part.splitlines())
    elif has_declaration or "\n" in value or "\r" in value:
        parts = value.splitlines()
    else:
        return None

    rows = []
    for part in parts:
        tokens = re.findall(r"[A-Za-z_][\w-]*|\.+", part.casefold())
        if tokens:
            rows.append(tuple(tokens))
    if len(rows) < 2 or any(len(row) < 2 for row in rows):
        return None
    return {
        "rows": tuple(rows),
        "has_declaration": has_declaration,
        "has_quotes": bool(quoted),
    }


def _score_css_grid(answer, candidates):
    parsed_candidates = [
        (candidate, _parse_css_grid_rows(candidate)) for candidate in candidates
    ]
    parsed_candidates = [
        pair for pair in parsed_candidates if pair[1] is not None
    ]
    if not parsed_candidates:
        return None
    parsed_answer = _parse_css_grid_rows(answer)
    if parsed_answer is None:
        score = 0
        matched = None
        matching_rows = 0
        row_count = 0
    else:
        comparisons = []
        answer_rows = parsed_answer["rows"]
        for candidate, parsed in parsed_candidates:
            candidate_rows = parsed["rows"]
            same_dimensions = (
                len(answer_rows) == len(candidate_rows)
                and all(
                    len(answer_row) == len(candidate_row)
                    for answer_row, candidate_row in zip(
                        answer_rows, candidate_rows
                    )
                )
            )
            matching = (
                sum(a == b for a, b in zip(answer_rows, candidate_rows))
                if same_dimensions else 0
            )
            comparisons.append(
                (matching / len(candidate_rows), matching, candidate)
            )
        ratio, matching_rows, matched_candidate = max(comparisons)
        score = round(100 * ratio, 2)
        matched = matched_candidate if ratio == 1 else None
        row_count = len(answer_rows)
    format_issues = []
    if parsed_answer is not None and not parsed_answer["has_declaration"]:
        format_issues.append("missing_declaration")
    if parsed_answer is not None and not parsed_answer["has_quotes"]:
        format_issues.append("missing_quotes")
    return {
        "score": score,
        "status": "scored",
        "confidence": 1.0,
        "method": EXACT_CSS_GRID_METHOD,
        "flag": "css_grid_format" if format_issues else None,
        "matched": matched,
        "rows": parsed_answer["rows"] if parsed_answer else None,
        "matching_rows": matching_rows,
        "row_count": row_count,
        "format_issues": format_issues,
    }


def _standalone_numeric_value(text):
    value = unicodedata.normalize("NFKC", _strip_assignment(text)).strip()
    match = NUMERIC_PATTERN.fullmatch(value)
    if match is None:
        return None
    return _parse_decimal(match.group())


def _score_exact_numeric(answer, candidates):
    expected_values = {
        value
        for candidate in candidates
        if (value := _standalone_numeric_value(candidate)) is not None
    }
    if not expected_values:
        return None
    occurrences = _numeric_occurrences(answer)
    distinct = {occurrence[0] for occurrence in occurrences}
    if not occurrences:
        return None
    matching_values = distinct & expected_values
    if len(distinct) != 1 and matching_values:
        return {
            "score": None,
            "status": "needs_review",
            "confidence": 0.0,
            "method": EXACT_NUMERIC_METHOD,
            "flag": "ambiguous",
            "values": sorted(str(value) for value in distinct),
        }
    if len(distinct) != 1:
        return {
            "score": 0,
            "status": "scored",
            "confidence": 1.0,
            "method": EXACT_NUMERIC_METHOD,
            "flag": None,
            "values": sorted(str(value) for value in distinct),
            "reference_values": sorted(str(value) for value in expected_values),
        }
    occurrence = occurrences[0]
    negated = _numeric_is_negated(answer, occurrence)
    return {
        "score": 100 if occurrence[0] in expected_values and not negated else 0,
        "status": "scored",
        "confidence": 1.0,
        "method": EXACT_NUMERIC_METHOD,
        "flag": None,
        "value": str(occurrence[0]),
        "reference_values": sorted(str(value) for value in expected_values),
        "negated": negated,
    }


def score_exact_answer(
    reference,
    answer,
    accepted_answers=(),
    key_points=(),
    request="",
):
    """Score one exact answer and return its auditable result fields."""
    if not isinstance(reference, str) or not reference.strip():
        return {
            "score": None,
            "status": "error",
            "confidence": 0.0,
            "method": EXACT_METHOD,
            "flag": "bad_reference",
            "evidence": {},
        }
    raw_answer = answer if isinstance(answer, str) else ""
    cleaned, tag_found, flag = _clean_answer(raw_answer)
    if not cleaned:
        return {
            "score": 0,
            "status": "scored",
            "confidence": 1.0,
            "method": EXACT_METHOD,
            "flag": flag or "empty",
            "evidence": {"extracted": "", "matched": None, "tag_found": tag_found},
        }

    normalized = _normalize(cleaned)
    if len(cleaned) <= 200 and any(
        phrase in normalized[:100] for phrase in REFUSAL_PHRASES
    ):
        return {
            "score": 0,
            "status": "scored",
            "confidence": 1.0,
            "method": EXACT_METHOD,
            "flag": "refusal",
            "evidence": {
                "extracted": cleaned,
                "matched": None,
                "tag_found": tag_found,
            },
        }

    if not isinstance(accepted_answers, (list, tuple)):
        accepted_answers = ()
    candidates = [reference]
    candidates.extend(
        candidate
        for candidate in accepted_answers
        if isinstance(candidate, str) and candidate.strip()
    )
    full_match = _match_full_exact_candidate(cleaned, candidates)
    full_match_result = (
        {
            "score": 100,
            "status": "scored",
            "confidence": 1.0,
            "method": EXACT_METHOD,
            "flag": flag,
            "evidence": {
                "extracted": cleaned,
                "matched": full_match,
                "tag_found": tag_found,
                "match_type": "full_candidate",
            },
        }
        if full_match is not None
        else None
    )
    for raw_special_result in (
        _score_structured_literal(cleaned, candidates),
        _score_css_grid(cleaned, candidates),
        _score_numeric_ratio(cleaned, candidates),
        _score_math_formula(cleaned, candidates),
        _score_exact_numeric(cleaned, candidates),
    ):
        if raw_special_result is None:
            continue
        special_result = dict(raw_special_result)
        special_flag = special_result.pop("flag", None) or flag
        method = special_result.pop("method")
        score = special_result.pop("score")
        status = special_result.pop("status")
        confidence = special_result.pop("confidence")
        if full_match_result is not None and score != 100:
            return full_match_result
        evaluation = {
            "score": score,
            "status": status,
            "confidence": confidence,
            "method": method,
            "flag": special_flag,
            "evidence": {
                "extracted": cleaned,
                "tag_found": tag_found,
                **special_result,
            },
        }
        return evaluation
    if full_match_result is not None:
        return full_match_result
    alternatives = _split_competing_answers(cleaned)
    if len(alternatives) > 1:
        matches = [
            _match_exact_candidate(alternative, candidates)
            for alternative in alternatives
        ]
        if any(match is None for match in matches):
            return {
                "score": None,
                "status": "needs_review",
                "confidence": 0.0,
                "method": EXACT_METHOD,
                "flag": "hedged",
                "evidence": {
                    "extracted": cleaned,
                    "matched": [match for match in matches if match],
                    "tag_found": tag_found,
                },
            }

    matched = _match_exact_candidate(cleaned, candidates)
    if matched is None and not key_points:
        matched = _contextual_concise_match(cleaned, candidates, request)
    score = 100 if matched is not None else 0
    result = {
        "score": score,
        "status": "scored",
        "confidence": 1.0,
        "method": EXACT_METHOD,
        "flag": flag,
        "evidence": {
            "extracted": cleaned,
            "matched": matched,
            "tag_found": tag_found,
        },
    }
    if score == 100 and matched is not None:
        matched_tokens = _tokens(matched)
        answer_tokens = _tokens(cleaned)
        if (
            _normalize(cleaned) != _normalize(matched)
            and len(matched_tokens) <= 4
            and len(answer_tokens) >= len(matched_tokens) + 6
            and _expanded_exact_requires_review(cleaned, candidates)
        ):
            result.update(
                status="needs_review",
                confidence=0.5,
                flag=flag or "expanded_exact_answer",
            )
    if (
        score == 0
        and (key_points == () or key_points == [])
    ):
        comparable_candidates = [
            candidate for candidate in candidates
            if _negation_parity(candidate) == _negation_parity(cleaned)
            and len(_tokens(candidate)) > 1
            and re.search(r"\s", candidate)
            and _parse_structured_literal(candidate) is None
        ]
        fuzzy_match, closest_match = (
            _best_difflib_match(cleaned, comparable_candidates)
            if comparable_candidates
            else (None, None)
        )
        result["evidence"]["difflib"] = closest_match
        if fuzzy_match is not None:
            ratio = fuzzy_match["ratio"]
            result.update(
                score=100 * ratio,
                status="needs_review",
                confidence=ratio,
                method=EXACT_FUZZY_METHOD,
                flag=flag or "fuzzy_match",
            )
            result["evidence"]["matched"] = fuzzy_match["candidate"]
    return result


def _base_result(method, score, status="scored", confidence=1.0, flag=None,
                 evidence=None):
    return {
        "score": score,
        "status": status,
        "confidence": confidence,
        "method": method,
        "flag": flag,
        "evidence": evidence or {},
    }


def score_distribution_warning(evaluations):
    """Describe a saturated item without changing any answer score."""
    scores = [
        evaluation.get("score")
        for evaluation in evaluations
        if evaluation.get("status") != "error"
        and isinstance(evaluation.get("score"), (int, float))
    ]
    if not scores:
        return None
    if all(score == 0 for score in scores):
        return "all_zero_scores"
    if all(score == 100 for score in scores):
        return "all_full_scores"
    return None


def reference_diagnostics(item, topic=None):
    """Return deterministic reference warnings without mutating an item."""
    if not isinstance(item, dict):
        return ["invalid_item"]
    answer_type = item.get("answer_type")
    response = item.get("response")
    accepted = item.get("accepted_answers", [])
    if not isinstance(accepted, list):
        accepted = []
    warnings = []
    if answer_type == "exact":
        result = score_exact_answer(
            response,
            response,
            accepted,
            item.get("key_points", []),
            item.get("request", ""),
        )
        if result.get("score") != 100:
            warnings.append("reference_self_mismatch")
    elif answer_type == "numeric":
        tolerance = item.get("numeric_tolerance")
        result = score_numeric_answer(
            response,
            response,
            0 if tolerance is None else tolerance,
            accepted,
        )
        if result.get("score") != 100:
            warnings.append("reference_self_mismatch")
    elif answer_type == "code":
        from services.benchmark_code_evaluation import (
            analyze_python_references,
            is_python_code_item,
        )

        if is_python_code_item(item, topic):
            analyses = analyze_python_references(item)
            if analyses and not analyses[0].get("valid_syntax"):
                warnings.append("invalid_primary_code_reference")
            if any(
                not analysis.get("valid_syntax")
                for analysis in analyses[1:]
            ):
                warnings.append("invalid_accepted_code_reference")
    return warnings


def _clean_model_answer(answer, method):
    raw_answer = answer if isinstance(answer, str) else ""
    cleaned, tag_found, flag = _clean_answer(raw_answer)
    evidence = {"extracted": cleaned, "tag_found": tag_found}
    if not cleaned:
        return cleaned, flag, _base_result(
            method, 0, flag=flag or "empty", evidence=evidence
        )
    normalized = _normalize(cleaned)
    if len(cleaned) <= 200 and any(
        phrase in normalized[:100] for phrase in REFUSAL_PHRASES
    ):
        return cleaned, flag, _base_result(
            method, 0, flag="refusal", evidence=evidence
        )
    return cleaned, flag, None


def _parse_decimal(raw_number):
    value = raw_number.strip().casefold()
    is_percent = value.endswith("%")
    if is_percent:
        value = value[:-1].strip()
    if "/" in value:
        numerator, denominator = value.split("/", 1)
        try:
            parsed = Decimal(numerator.strip()) / Decimal(denominator.strip())
        except (InvalidOperation, ZeroDivisionError):
            return None
    else:
        value = value.replace(",", "")
        try:
            parsed = Decimal(value)
        except InvalidOperation:
            return None
    return parsed / 100 if is_percent else parsed


def _numeric_occurrences(text):
    occurrences = []
    for match in NUMERIC_PATTERN.finditer(unicodedata.normalize("NFKC", text)):
        value = _parse_decimal(match.group())
        if value is not None:
            occurrences.append((value, match.group(), match.start(), match.end()))
    return occurrences


UNIT_ALIASES = tuple(
    sorted(
        (
            (
                unicodedata.normalize("NFKC", alias).casefold(),
                canonical,
            )
            for canonical, aliases in UNIT_GROUPS.items()
            for alias in aliases
        ),
        key=lambda item: len(item[0]),
        reverse=True,
    )
)


def _extract_unit(text, occurrence):
    normalized_text = unicodedata.normalize("NFKC", text).casefold()
    if str(occurrence[1]).strip().endswith("%"):
        return "%", "%"
    suffix = normalized_text[occurrence[3] :]
    for alias, canonical in UNIT_ALIASES:
        pattern = re.escape(alias).replace(r"\ ", r"\s*")
        if re.match(rf"\s*{pattern}(?![a-z])", suffix):
            return canonical, alias

    unknown = re.match(r"\s*([a-z°][a-z0-9°/%^²-]*)", suffix)
    if unknown:
        return None, unknown.group(1)
    return None, None


def _numeric_is_negated(answer, occurrence):
    preceding = _tokens(answer[: occurrence[2]])[-3:]
    return any(token in NEGATIONS for token in preceding)


def _inside_parentheses(text, position):
    """Return whether a position is enclosed by round parentheses."""
    depth = 0
    for character in text[:position]:
        if character == "(":
            depth += 1
        elif character == ")" and depth:
            depth -= 1
    return depth > 0


def _primary_numeric_occurrence(text, occurrences):
    """Select a stated result when the remaining numbers are derivation detail."""
    outside = [
        occurrence
        for occurrence in occurrences
        if not _inside_parentheses(text, occurrence[2])
    ]
    if len({occurrence[0] for occurrence in outside}) == 1 and outside:
        return outside[0]
    return None


def _unit_identity(canonical, raw):
    """Return a comparable identity for known and matching unknown units."""
    if canonical:
        return f"known:{canonical}"
    if not raw:
        return None
    normalized = unicodedata.normalize("NFKC", raw).casefold()
    normalized = normalized.replace("²", "2").replace("^", "")
    normalized = re.sub(r"\s+", "", normalized)
    return f"unknown:{normalized}"


def score_numeric_answer(reference, answer, tolerance, accepted_answers=()):
    """Score one numeric answer with an explicit relative tolerance."""
    if isinstance(tolerance, bool) or not isinstance(tolerance, (int, float)):
        return _base_result(
            NUMERIC_METHOD, None, "error", 0.0, "bad_reference"
        )
    if not isinstance(reference, str) or not reference.strip():
        return _base_result(
            NUMERIC_METHOD, None, "error", 0.0, "bad_reference"
        )
    cleaned, clean_flag, terminal = _clean_model_answer(answer, NUMERIC_METHOD)
    if terminal:
        return terminal

    occurrences = _numeric_occurrences(cleaned)
    if not occurrences:
        aliases = [
            alias for alias in accepted_answers
            if isinstance(alias, str) and not _numeric_occurrences(alias)
        ] if isinstance(accepted_answers, (list, tuple)) else []
        matched = _match_exact_candidate(cleaned, aliases)
        if matched is not None:
            return _base_result(
                NUMERIC_METHOD, 100, flag=clean_flag,
                evidence={"matched": matched, "match_type": "text_alias"},
            )
        return _base_result(
            NUMERIC_METHOD, None, "needs_review", 0.0, "no_number",
            {"extracted": cleaned},
        )
    distinct_values = {occurrence[0] for occurrence in occurrences}
    occurrence = (
        occurrences[0]
        if len(distinct_values) == 1
        else _primary_numeric_occurrence(cleaned, occurrences)
    )
    if occurrence is None:
        return _base_result(
            NUMERIC_METHOD, None, "needs_review", 0.0, "ambiguous",
            {"values": [str(value) for value in sorted(distinct_values)]},
        )
    if _numeric_is_negated(cleaned, occurrence):
        return _base_result(
            NUMERIC_METHOD, 0, flag=clean_flag,
            evidence={"value": str(occurrence[0]), "negated": True},
        )

    candidates = [reference]
    if isinstance(accepted_answers, (list, tuple)):
        candidates.extend(
            alias for alias in accepted_answers if isinstance(alias, str)
        )
    answer_unit, raw_answer_unit = _extract_unit(cleaned, occurrence)
    answer_unit_identity = _unit_identity(answer_unit, raw_answer_unit)
    unresolved_unit = False
    comparable_candidate = False
    tolerance_value = Decimal(str(tolerance))
    for candidate_index, candidate in enumerate(candidates):
        reference_values = _numeric_occurrences(candidate)
        if len({entry[0] for entry in reference_values}) != 1:
            continue
        reference_occurrence = reference_values[0]
        reference_unit, raw_reference_unit = _extract_unit(
            candidate, reference_occurrence
        )
        reference_unit_identity = _unit_identity(
            reference_unit, raw_reference_unit
        )
        if answer_unit_identity and reference_unit_identity:
            if answer_unit_identity != reference_unit_identity:
                if answer_unit and reference_unit:
                    comparable_candidate = True
                else:
                    unresolved_unit = True
                continue
        elif (
            answer_unit_identity
            and not reference_unit_identity
            and candidate_index == 0
        ):
            unresolved_unit = True
            continue
        comparable_candidate = True
        expected = reference_occurrence[0]
        difference = abs(occurrence[0] - expected)
        allowed = tolerance_value if expected == 0 else abs(expected) * tolerance_value
        if difference <= allowed:
            return _base_result(
                NUMERIC_METHOD, 100, flag=clean_flag,
                evidence={
                    "value": str(occurrence[0]),
                    "reference_value": str(expected),
                    "difference": str(difference),
                    "allowed_difference": str(allowed),
                    "unit": answer_unit,
                },
            )
    if comparable_candidate:
        return _base_result(
            NUMERIC_METHOD, 0, flag=clean_flag,
            evidence={"value": str(occurrence[0]), "unit": answer_unit},
        )
    if unresolved_unit:
        return _base_result(
            NUMERIC_METHOD, None, "needs_review", 0.0, "unit_review",
            {"value": str(occurrence[0]), "unit": raw_answer_unit},
        )
    return _base_result(
        NUMERIC_METHOD, 0, flag=clean_flag,
        evidence={"value": str(occurrence[0])},
    )


def _critical_tokens(texts):
    critical = set()
    for text in texts:
        if not isinstance(text, str):
            continue
        critical.update(
            match.group().casefold()
            for match in re.finditer(r"(?<![\w.])-?\d+(?:\.\d+)?", text)
        )
        critical.update(
            match.group().casefold()
            for match in re.finditer(r"\b[A-Z]{2,}\b", text)
        )
    return sorted(critical)


def _critical_token_cap(critical, missing):
    if not critical or not missing:
        return 1.0
    covered_share = (len(critical) - len(missing)) / len(critical)
    return 0.4 + 0.6 * covered_share


def _negation_parity(text):
    return sum(token in NEGATIONS for token in _tokens(text)) % 2


def score_open_lexical_answer(reference, answer, key_points=(), references=()):
    """Score an open answer with the documented lexical fallback."""
    if not isinstance(reference, str) or not reference.strip():
        return _base_result(
            LEXICAL_METHOD, None, "error", 0.0, "bad_reference"
        )
    cleaned, clean_flag, terminal = _clean_model_answer(answer, LEXICAL_METHOD)
    if terminal:
        terminal["confidence"] = 0.5
        return terminal

    candidates = [reference]
    if isinstance(references, (list, tuple)):
        candidates.extend(
            value for value in references
            if isinstance(value, str) and value.strip()
        )
    candidate_scores = [
        (_token_f1(candidate, cleaned), candidate) for candidate in candidates
    ]
    token_f1, closest_reference = max(candidate_scores, key=lambda pair: pair[0])
    score = round(100 * token_f1, 2)
    supporting_texts = candidates + (
        [value for value in key_points if isinstance(value, str)]
        if isinstance(key_points, (list, tuple)) else []
    )
    critical = _critical_tokens(supporting_texts)
    answer_tokens = set(_tokens(cleaned))
    missing_critical = [
        token for token in critical
        if not set(_tokens(token)).issubset(answer_tokens)
    ]
    if missing_critical:
        score = min(
            score,
            round(100 * _critical_token_cap(critical, missing_critical), 2),
        )

    negation_mismatch = (
        _negation_parity(closest_reference) != _negation_parity(cleaned)
    )
    if negation_mismatch:
        score = 0.0
    needs_review = 25 <= score <= 75 or negation_mismatch
    status = "needs_review" if needs_review else "scored"
    key_point_coverage = None
    if isinstance(key_points, (list, tuple)) and key_points:
        covered = sum(
            _match_exact_candidate(cleaned, [point]) is not None
            for point in key_points if isinstance(point, str) and point.strip()
        )
        valid_count = sum(
            isinstance(point, str) and bool(point.strip()) for point in key_points
        )
        key_point_coverage = covered / valid_count if valid_count else None
    return _base_result(
        LEXICAL_METHOD, score, status, 0.5,
        clean_flag or ("negation_mismatch" if negation_mismatch else None),
        {
            "token_f1": token_f1,
            "closest_reference": closest_reference,
            "missing_critical_tokens": missing_critical,
            "negation_mismatch": negation_mismatch,
            "literal_key_point_coverage": key_point_coverage,
        },
    )


class BenchmarkEvaluationService:
    """Evaluate controlled benchmark slices and persist their audit data."""

    def __init__(self, repository=None, metadata_repository=None):
        self.repository = repository or BenchmarkRepository()
        self.metadata = metadata_repository or BENCHMARK_METADATA

    def pending_answer_count(self, filename):
        """Return unscored answers assigned to deterministic evaluation."""
        content = self.repository.load(filename)
        return sum(
            1
            for _topic, _item_index, item, _branch in self._supported_matches(
                content
            )
            for answer in item.get("answers", [])
            if isinstance(answer, dict)
            and "score" not in answer
            and evaluation_branch(item, answer) in {
                PYTHON_EXACT,
                PYTHON_NUMERIC,
                PYTHON_OPEN_SHORT,
            }
        )

    def evaluate_supported_items(self, filename, progress_callback=None):
        """Evaluate supported items and save each completed answer."""
        content = self.repository.load(filename)
        original_content = copy.deepcopy(content)
        metadata = self.metadata.metadata(filename)
        if metadata is None:
            raise LookupError(f"No benchmark metadata for {filename}.")

        matches = [
            match
            for match in self._supported_matches(content)
            if self._has_unscored_answer(match[2])
        ]
        if not matches:
            raise ValueError(
                "No deterministically scorable benchmark items were found."
            )

        category = metadata["category"]
        config = {
            "answer_types": ["exact", "numeric"],
            "exact_deterministic_methods": [
                EXACT_METHOD,
                EXACT_LITERAL_METHOD,
                EXACT_NUMERIC_METHOD,
                EXACT_CSS_GRID_METHOD,
                EXACT_RATIO_METHOD,
                EXACT_FORMULA_METHOD,
            ],
            "exact_method_combination": "structured_methods_take_precedence",
            "exact_fuzzy_method": EXACT_FUZZY_METHOD,
            "exact_fuzzy_minimums": EXACT_FUZZY_MINIMUMS,
            "language": "en",
            "negation_language": "en",
            "numeric_null_tolerance": 0,
            "numeric_unit_policy": "review_unresolved",
            "score_scale": [0, 100],
        }
        config_hash = _sha256(config)
        source_file_hash = _sha256(original_content)
        evaluated_items = []
        total_count = sum(
            1
            for _topic, _item_index, item, _branch in matches
            for answer in item.get("answers", [])
            if isinstance(answer, dict)
            and "score" not in answer
            and evaluation_branch(item, answer) in {
                PYTHON_EXACT,
                PYTHON_NUMERIC,
                PYTHON_OPEN_SHORT,
            }
        )
        processed_count = 0
        scored_count = 0
        review_count = 0
        error_count = 0

        def progress(event):
            if progress_callback is not None:
                progress_callback(
                    {
                        "type": "progress",
                        "method": "deterministic",
                        "scoring_method": "raw_python",
                        **event,
                    }
                )

        progress(
            {
                "stage": "prepared",
                "total": total_count,
                "item_count": len(matches),
            }
        )

        for item_position, (topic_name, item_index, item, branch) in enumerate(
            matches, 1
        ):
            answers = item.get("answers")
            if not isinstance(answers, list):
                continue
            item_identity = {
                "category": category,
                "topic": topic_name,
                "request": item.get("request"),
                "response": item.get("response"),
                "answer_type": item.get("answer_type"),
                "accepted_answers": item.get("accepted_answers", []),
                "numeric_tolerance": item.get("numeric_tolerance"),
                "key_points": item.get("key_points", []),
                "references": item.get("references", []),
            }
            item_reference_warnings = reference_diagnostics(item, topic_name)
            evaluations = []
            for answer_index, answer_data in enumerate(answers):
                if not isinstance(answer_data, dict):
                    continue
                if "score" in answer_data:
                    continue
                answer_branch = evaluation_branch(item, answer_data)
                if answer_branch not in {
                    PYTHON_EXACT,
                    PYTHON_NUMERIC,
                    PYTHON_OPEN_SHORT,
                }:
                    continue
                current_count = processed_count + 1
                progress_context = {
                    "current": current_count,
                    "total": total_count,
                    "topic": topic_name,
                    "item_index": item_index,
                    "item_position": item_position,
                    "item_count": len(matches),
                    "answer_index": answer_index,
                    "model_name": str(answer_data.get("model_name") or ""),
                }
                progress({"stage": "scoring", **progress_context})
                if answer_branch == PYTHON_EXACT:
                    result = score_exact_answer(
                        item.get("response"),
                        answer_data.get("model_answer"),
                        item.get("accepted_answers", []),
                        item.get("key_points", []),
                        item.get("request", ""),
                    )
                elif answer_branch == PYTHON_NUMERIC:
                    tolerance = item.get("numeric_tolerance")
                    result = score_numeric_answer(
                        item.get("response"),
                        answer_data.get("model_answer"),
                        0 if tolerance is None else tolerance,
                        item.get("accepted_answers", []),
                    )
                else:
                    result = score_short_open_answer(
                        item.get("response"),
                        answer_data.get("model_answer"),
                        item.get("accepted_answers", []),
                        item.get("key_points", []),
                    )
                if result["status"] != "error":
                    apply_evaluation_result(
                        answer_data,
                        result,
                        deterministic_scoring_method(result["method"]),
                    )
                    self.repository.save(filename, content)
                model_name = answer_data.get("model_name", "")
                model_answer = answer_data.get("model_answer", "")
                evaluations.append(
                    {
                        "answer_index": answer_index,
                        "answer_hash": _sha256(
                            {
                                "model_name": model_name,
                                "model_answer": model_answer,
                            }
                        ),
                        "model_name": model_name,
                        **result,
                    }
                )
                processed_count += 1
                if result["status"] == "error":
                    error_count += 1
                    progress({"stage": "failed", **progress_context})
                elif result["status"] == "needs_review":
                    review_count += 1
                    progress(
                        {
                            "stage": "scored",
                            **progress_context,
                            "score": answer_data.get("score"),
                            "status": result["status"],
                            "scoring_method": answer_data.get(
                                "scoring_method", "raw_python"
                            ),
                        }
                    )
                else:
                    scored_count += 1
                    progress(
                        {
                            "stage": "scored",
                            **progress_context,
                            "score": result["score"],
                            "status": result["status"],
                            "scoring_method": answer_data.get(
                                "scoring_method", "raw_python"
                            ),
                        }
                    )
            item_result = {
                "topic": topic_name,
                "item_index": item_index,
                "item_hash": _sha256(item_identity),
                "answer_type": branch,
                "reference_warnings": item_reference_warnings,
                "evaluations": evaluations,
            }
            distribution_warning = score_distribution_warning(evaluations)
            if distribution_warning:
                item_result["score_distribution_warning"] = (
                    distribution_warning
                )
            evaluated_items.append(item_result)

        evaluated_at = datetime.now(timezone.utc).isoformat()
        existing_data = self.metadata.evaluation_data(filename) or {}
        evaluation_data = {
            **existing_data,
            "schema_version": 1,
            "scorer_version": SCORER_VERSION,
            "config_hash": config_hash,
            "source_file_hash": source_file_hash,
            "result_file_hash": _sha256(content),
            "evaluated_at": evaluated_at,
            "category": category,
            "difficulty": metadata["difficulty"],
            "items": evaluated_items,
            "scored_count": scored_count,
            "review_count": review_count,
            "error_count": error_count,
        }

        progress(
            {
                "stage": "saving",
                "current": processed_count,
                "total": total_count,
            }
        )
        self.repository.save(filename, content)
        self.metadata.evaluation_data(filename, evaluation_data)
        return evaluation_data

    @staticmethod
    def _has_unscored_answer(item):
        answers = item.get("answers")
        return isinstance(answers, list) and any(
            isinstance(answer, dict) and "score" not in answer
            for answer in answers
        )

    @staticmethod
    def _supported_matches(content):
        if not isinstance(content, list):
            return
        for section in content:
            if not isinstance(section, dict):
                continue
            for topic_name, section_content in section.items():
                if not isinstance(section_content, dict):
                    continue
                items = section_content.get(BENCHMARK_ITEMS_KEY)
                if not isinstance(items, list):
                    continue
                for item_index, item in enumerate(items):
                    if not isinstance(item, dict):
                        continue
                    answers = item.get("answers", [])
                    if not isinstance(answers, list):
                        continue
                    branches = {
                        evaluation_branch(item, answer)
                        for answer in answers
                        if isinstance(answer, dict) and "score" not in answer
                    }
                    if branches & {
                        PYTHON_EXACT,
                        PYTHON_NUMERIC,
                        PYTHON_OPEN_SHORT,
                    }:
                        yield topic_name, item_index, item, "mixed_deterministic"
