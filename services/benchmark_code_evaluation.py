"""Safe static analysis helpers for source-code benchmark answers."""

import ast
import json
import re


FENCED_CODE_PATTERN = re.compile(
    r"```[ \t]*(?P<language>[^\r\n`]*)[ \t]*\r?\n"
    r"(?P<code>.*?)```",
    re.DOTALL,
)
PYTHON_LANGUAGE_NAMES = {"py", "python", "python3"}
IMPLEMENTATION_REQUEST_PATTERN = re.compile(
    r"\b(?:implement|write|create|define|provide|construct)\b.*"
    r"\b(?:code|function|method|class|decorator|script|program|lambda)\b",
    re.IGNORECASE | re.DOTALL,
)
PYTHON_STATEMENT_PATTERN = re.compile(
    r"(?:^|\n)\s*(?:async\s+def|def|class|from|import|for|while|try|with)\b",
    re.IGNORECASE,
)


def is_python_code_item(item, topic):
    """Return whether an explicit code item requires Python source."""
    if not isinstance(item, dict) or item.get("answer_type") != "code":
        return False
    topic_name = str(topic or "").strip().casefold()
    request = str(item.get("request") or "")
    return topic_name == "python" or bool(re.search(r"\bpython\b", request, re.I))


def requires_python_ast(item, topic=None):
    """Return whether an item confidently expects Python source code."""
    if not isinstance(item, dict):
        return False
    if is_python_code_item(item, topic):
        return True
    if item.get("answer_type") != "exact":
        return False

    request = str(item.get("request") or "")
    topic_name = str(topic or "").strip().casefold()
    python_context = topic_name == "python" or bool(
        re.search(r"\bpython\b", request, re.IGNORECASE)
    )
    asks_for_implementation = bool(
        IMPLEMENTATION_REQUEST_PATTERN.search(request)
    )
    accepted_answers = item.get("accepted_answers", [])
    if not isinstance(accepted_answers, list):
        accepted_answers = []
    references = [item.get("response", ""), *accepted_answers]
    for reference in references:
        text = str(reference or "").strip()
        if not text:
            continue
        fenced = list(FENCED_CODE_PATTERN.finditer(text))
        if any(
            match.group("language").strip().casefold()
            in PYTHON_LANGUAGE_NAMES
            for match in fenced
        ):
            return True
        source = extract_code_block(text)
        try:
            tree = ast.parse(source, mode="exec")
            compile(tree, "<benchmark-reference>", "exec")
        except SyntaxError:
            if python_context and PYTHON_STATEMENT_PATTERN.search(source):
                return True
            continue
        if any(
            isinstance(
                node,
                (
                    ast.FunctionDef,
                    ast.AsyncFunctionDef,
                    ast.ClassDef,
                    ast.Import,
                    ast.ImportFrom,
                ),
            )
            for node in ast.walk(tree)
        ):
            return True
        if asks_for_implementation and any(
            isinstance(
                node,
                (
                    ast.Assign,
                    ast.AnnAssign,
                    ast.AugAssign,
                    ast.Call,
                    ast.Lambda,
                    ast.ListComp,
                    ast.SetComp,
                    ast.DictComp,
                    ast.GeneratorExp,
                ),
            )
            for node in ast.walk(tree)
        ):
            return True
    return False


def extract_code_block(value):
    """Extract the most relevant fenced code block or return the raw text."""
    text = str(value or "").strip()
    matches = list(FENCED_CODE_PATTERN.finditer(text))
    if not matches:
        return text

    def priority(match):
        language = match.group("language").strip().casefold()
        if language in PYTHON_LANGUAGE_NAMES:
            language_priority = 2
        elif not language:
            language_priority = 1
        else:
            language_priority = 0
        return language_priority, len(match.group("code"))

    selected = max(matches, key=priority)
    return selected.group("code").strip()


def distinct_code_blocks(value):
    """Return distinct fenced source blocks without choosing one silently."""
    text = str(value or "").strip()
    blocks = []
    identities = set()
    for match in FENCED_CODE_PATTERN.finditer(text):
        language = match.group("language").strip().casefold()
        if language and language not in PYTHON_LANGUAGE_NAMES:
            continue
        code = match.group("code").strip()
        identity = code.replace("\r\n", "\n").replace("\r", "\n")
        if code and identity not in identities:
            identities.add(identity)
            blocks.append(code)
    return blocks


class _StructureVisitor(ast.NodeVisitor):
    """Collect a compact, non-executable summary of Python structure."""

    def __init__(self):
        self.depth = 0
        self.functions = []
        self.calls = set()
        self.imports = set()
        self.scope_declarations = set()

    def _visit_function(self, node, kind):
        self.functions.append(
            {
                "name": node.name,
                "kind": kind,
                "depth": self.depth,
                "positional_parameters": len(node.args.posonlyargs)
                + len(node.args.args),
                "has_varargs": node.args.vararg is not None,
                "has_kwargs": node.args.kwarg is not None,
                "decorators": len(node.decorator_list),
            }
        )
        self.depth += 1
        self.generic_visit(node)
        self.depth -= 1

    def visit_FunctionDef(self, node):
        self._visit_function(node, "function")

    def visit_AsyncFunctionDef(self, node):
        self._visit_function(node, "async_function")

    def visit_Call(self, node):
        name = _call_name(node.func)
        if name:
            self.calls.add(name)
        self.generic_visit(node)

    def visit_Import(self, node):
        self.imports.update(alias.name for alias in node.names)

    def visit_ImportFrom(self, node):
        module = node.module or ""
        self.imports.update(
            f"{module}.{alias.name}".strip(".") for alias in node.names
        )

    def visit_Global(self, node):
        self.scope_declarations.update(f"global {name}" for name in node.names)

    def visit_Nonlocal(self, node):
        self.scope_declarations.update(
            f"nonlocal {name}" for name in node.names
        )


def _call_name(node):
    if isinstance(node, ast.Name):
        return node.id
    if isinstance(node, ast.Attribute):
        parent = _call_name(node.value)
        return f"{parent}.{node.attr}" if parent else node.attr
    return None


def analyze_python_source(value):
    """Parse and compile Python source without executing it."""
    blocks = distinct_code_blocks(value)
    source = blocks[0] if blocks else extract_code_block(value)
    if not source:
        return {
            "language": "python",
            "valid_syntax": False,
            "error": "The candidate does not contain source code.",
            "line": None,
            "column": None,
        }

    try:
        tree = ast.parse(source, mode="exec")
        compile(tree, "<benchmark-answer>", "exec")
    except SyntaxError as error:
        return {
            "language": "python",
            "valid_syntax": False,
            "error": error.msg,
            "line": error.lineno,
            "column": error.offset,
        }

    visitor = _StructureVisitor()
    visitor.visit(tree)
    top_level_functions = [
        node.name
        for node in tree.body
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
    ]
    result = {
        "language": "python",
        "valid_syntax": True,
        "top_level_functions": top_level_functions,
        "functions": visitor.functions,
        "calls": sorted(visitor.calls),
        "imports": sorted(visitor.imports),
        "scope_declarations": sorted(visitor.scope_declarations),
        "node_count": sum(1 for _node in ast.walk(tree)),
    }
    if len(blocks) > 1:
        result["multiple_code_blocks"] = len(blocks)
    return result


def python_ast_context(item, candidate_analysis):
    """Return trusted AST evidence for a candidate and its references."""
    reference_analyses = analyze_python_references(item)
    payload = {
        "candidate": candidate_analysis,
        "references": reference_analyses,
        "limits": (
            "AST confirms Python syntax and structural facts only. It does not "
            "prove runtime behavior or semantic correctness."
        ),
    }
    return json.dumps(payload, ensure_ascii=False, indent=2)


def analyze_python_references(item):
    """Return static analyses for every declared Python reference."""
    accepted_answers = item.get("accepted_answers", [])
    if not isinstance(accepted_answers, list):
        accepted_answers = []
    references = [item.get("response", ""), *accepted_answers]
    return [analyze_python_source(reference) for reference in references]


def invalid_python_result(analysis):
    """Return a definitive score for Python that cannot be compiled."""
    error = str(analysis.get("error") or "invalid Python syntax")
    location = analysis.get("line")
    reason = f"The candidate is not valid Python: {error}"
    if location is not None:
        reason += f" at line {location}"
    return {
        "score": 0.0,
        "status": "scored",
        "confidence": 1.0,
        "fatal_error": True,
        "reference_conflict": False,
        "outcome_results": [],
        "key_point_results": [],
        "invalid_evidence_indexes": [],
        "invalid_outcome_evidence_indexes": [],
        "reason": reason + ".",
        "flag": "python_syntax_error",
        "method": "code.ast_syntax",
        "ast_analysis": analysis,
    }
