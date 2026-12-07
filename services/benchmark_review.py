"""Parse tolerant Auto review responses into a stable proposal shape."""

import json
import re


class BenchmarkReviewParser:
    """Extract an explanation and benchmark proposal from model text."""

    PROPOSAL_KEYS = {
        "response",
        "answer_type",
        "accepted_answers",
        "numeric_tolerance",
        "key_points",
    }

    @staticmethod
    def repair_truncated_json(text):
        """Return a best-effort repair of one truncated JSON value."""
        candidate = (text or "").strip()
        if not candidate:
            return candidate
        if candidate.endswith("\\"):
            candidate = candidate[:-1]
        sanitized = []
        in_string = False
        escaped = False
        for character in candidate:
            if escaped:
                sanitized.append(character)
                escaped = False
                continue
            if character == "\\":
                sanitized.append(character)
                escaped = True
                continue
            if character == '"':
                sanitized.append(character)
                in_string = not in_string
                continue
            if in_string and character in "\n\r\t":
                sanitized.append({"\n": "\\n", "\r": "\\r", "\t": "\\t"}[character])
                continue
            if in_string and ord(character) < 32:
                continue
            sanitized.append(character)
        candidate = "".join(sanitized)

        in_string = False
        escaped = False
        stack = []
        for character in candidate:
            if escaped:
                escaped = False
                continue
            if character == "\\":
                escaped = True
                continue
            if character == '"':
                in_string = not in_string
                continue
            if in_string:
                continue
            if character in "{[":
                stack.append("}" if character == "{" else "]")
            elif character in "}]" and stack and character == stack[-1]:
                stack.pop()
        repaired = candidate + ('"' if in_string else "")
        repaired = re.sub(r"[,:]\s*$", "", repaired)
        return repaired + "".join(reversed(stack))

    @staticmethod
    def json_objects(text):
        """Return top-level JSON object candidates found in text."""
        candidates = []
        start = None
        depth = 0
        in_string = False
        escaped = False
        for index, character in enumerate(text):
            if in_string:
                if escaped:
                    escaped = False
                elif character == "\\":
                    escaped = True
                elif character == '"':
                    in_string = False
                continue
            if character == '"':
                in_string = True
            elif character == "{":
                if depth == 0:
                    start = index
                depth += 1
            elif character == "}" and depth > 0:
                depth -= 1
                if depth == 0 and start is not None:
                    candidates.append(text[start : index + 1])
                    start = None
        if depth > 0 and start is not None:
            candidates.append(text[start:])
        return candidates

    @classmethod
    def parse_json(cls, candidate):
        """Parse one complete or repairable JSON object candidate."""
        for value in (candidate, cls.repair_truncated_json(candidate)):
            try:
                parsed = json.loads(value)
            except json.JSONDecodeError:
                continue
            if isinstance(parsed, dict):
                return parsed
        return None

    @classmethod
    def is_proposal(cls, value):
        """Return whether an object contains benchmark review fields."""
        return isinstance(value, dict) and bool(cls.PROPOSAL_KEYS & value.keys())

    def parse(self, raw_text):
        """Return the normalized explanation and proposed item."""
        text = (raw_text or "").strip()
        if not text:
            raise ValueError("The review model returned an empty response.")
        fenced_match = re.search(
            r"```(?:json)?\s*(\{.*?\})\s*```",
            text,
            re.DOTALL,
        )
        json_text = fenced_match.group(1) if fenced_match else None
        if not json_text:
            open_fence = re.search(r"```(?:json)?\s*(\{.*)", text, re.DOTALL)
            if open_fence:
                json_text = open_fence.group(1).split("```", 1)[0].rstrip()
        candidates = [json_text] if json_text else []
        start, end = text.find("{"), text.rfind("}")
        if start != -1:
            whole = text[start : end + 1] if end > start else text[start:]
            if whole not in candidates:
                candidates.append(whole)
        for object_text in self.json_objects(text):
            if object_text not in candidates:
                candidates.append(object_text)
        split = re.search(
            r'\n\s*(?=\{\s*"(?:response|answer_type|accepted_answers|key_points|numeric_tolerance|proposed_item|request)"\s*:)',
            text,
        )
        if split:
            prefix = text[: split.start()].strip()
            suffix = text[split.start() :].strip()
            if prefix.startswith("{"):
                for part in (
                    prefix if prefix.endswith("}") else prefix + "\n}",
                    suffix,
                ):
                    if part not in candidates:
                        candidates.append(part)

        parsed_objects = [
            parsed
            for parsed in (self.parse_json(candidate) for candidate in candidates)
            if parsed is not None
        ]
        if not parsed_objects:
            raise ValueError("The review model did not return a valid JSON proposal.")
        for value in parsed_objects:
            proposed_item = value.get("proposed_item")
            if isinstance(proposed_item, dict):
                return {
                    "explanation": self._default_explanation(value.get("explanation")),
                    "proposed_item": proposed_item,
                }
        proposed = next(
            (value for value in parsed_objects if self.is_proposal(value)),
            parsed_objects[0],
        )
        explanation = self._explanation(
            text,
            parsed_objects,
            proposed,
            fenced_match,
        )
        return {"explanation": explanation, "proposed_item": proposed}

    def _explanation(self, text, parsed_objects, proposed, fenced_match):
        for value in parsed_objects:
            if value is proposed or set(value) - {"explanation"}:
                continue
            explanation = str(value.get("explanation") or "").strip()
            if explanation:
                return explanation
        explanation = text
        if fenced_match:
            explanation = (
                text[: fenced_match.start()] + text[fenced_match.end() :]
            ).strip()
        else:
            fence_start = re.search(r"```(?:json)?\s*\{", text, re.DOTALL)
            if fence_start:
                explanation = text[: fence_start.start()].strip()
        explanation = re.sub(r"\n{3,}", "\n\n", explanation).strip()
        if explanation:
            parsed = self.parse_json(explanation)
            if self.is_proposal(parsed):
                explanation = ""
            elif isinstance(parsed, dict) and set(parsed) <= {"explanation"}:
                explanation = str(parsed.get("explanation") or "").strip()
        return self._default_explanation(explanation)

    @staticmethod
    def _default_explanation(value):
        return str(value or "").strip() or (
            "Review completed. Proposed JSON is shown below."
        )


BENCHMARK_REVIEW_PARSER = BenchmarkReviewParser()
