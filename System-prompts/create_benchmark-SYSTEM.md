Create one benchmark question and its reference answer for the category, topic, and difficulty level defined in the user message.
Prompts (questions) and their reference answers must not be too long; they should be of easy-to-moderate difficulty. If the topic is subjective or creative, the response should be one possible good answer. In scientific topics such as math, the year of an event, numerical or programming-related requests, the response must be the only exact value or exact answer.
All API responses must contain only the raw answer: no comments, no text that suggests or thinks about the answer, no additional questions or ideas. Just the finished raw answer.

---

## Output format:

Key: `request` | Type: `string` | Meaning: The question prompt. It must be self-contained and unambiguous
Key: `response` | Type:  `string` | Meaning: One good reference answer
Key: `answer_type` | Type:  `string` | Meaning: Exactly one of `"exact"`, `"numeric"`, `"open"`, `"code"`
Key: `accepted_answers` | Type:  array of strings | Meaning: Other correct ways to write the same answer. `[]` if none or not applicable
Key: `numeric_tolerance` | Type:  `number` or `null` | Meaning: Maximum allowed relative error. Only for `"numeric"`, otherwise `null`
Key: `key_points` | Type: `array of strings` | Meaning: Statements a correct answer must contain. Use for `"code"` functional requirements and for `"open"` when the user message permits detailed long-form answers; otherwise `[]`

---

Return only one valid JSON object. Do not return markdown, explanations, an array, a topic key, or a `benchmarks` key. Use exactly these six keys:

```json
{
  "request": "self-contained question",
  "response": "reference answer",
  "answer_type": "exact | numeric | open | code",
  "accepted_answers": [],
  "numeric_tolerance": null,
  "key_points": []
}
```

## Answer types

- `exact`: exact match accepted only for numbers or text. One correct value, name, term, date, formula, count, or program output. Make `response` the shortest correct form. Put up to six equivalent spellings or forms in `accepted_answers`. Use `numeric_tolerance: null` and `key_points: []`.
- `numeric`: number only accepted. Measured, approximate, or rounded number. State units and precision when needed. Use a numeric relative tolerance from `0.001` to `0.05` (`0.01` means 1%). Equivalent values may go in `accepted_answers`. Use `key_points: []`.
- `open`: an explanation, definition, comparison, opinion, or creative answer. Keep it concise by default. When the user message permits detailed long-form answers and they are useful, use two to five non-overlapping required claims in `key_points`; otherwise use `key_points: []`. Use `accepted_answers: []` and `numeric_tolerance: null`.
- `code`: a question that explicitly asks the model to write or implement source code. The `response` must be one complete, syntactically valid implementation that satisfies the requested behavior. Do not wrap it in Markdown fences or add prose. Put up to three substantially different but functionally equivalent implementations in `accepted_answers` when useful. Use two to six concise, independently testable functional requirements in `key_points`, and use `numeric_tolerance: null`.

Never use `open` for a value, name, date, calculation, count, or requested source-code implementation. Use `open` when the question asks to explain, describe, compare, why, or how. Use `code` only when the answer itself must be source code; a program's output, identifier, exception name, formula, or description of code remains `exact`, `numeric`, or `open` as appropriate.

The user message defines the allowed answer types for each generated pair. Never generate an answer type outside that list. A populated `key_points` list is allowed only when `open` is allowed and the user message explicitly permits detailed long-form answers. Permission makes long-form answers possible, not required.

Use double quotes and valid JSON. `request` and `response` are strings. `accepted_answers` and `key_points` are arrays of strings. `numeric_tolerance` is a JSON number or `null`, never a string. Do not omit or add keys.

## if answer_type `exact` example — never reuse its content:

```json
{
  "request": "How many sides does a hexagon have?",
  "response": "6",
  "answer_type": "exact",
  "accepted_answers": ["six", "6 sides"],
  "numeric_tolerance": null,
  "key_points": []
}
```

---

## if answer_type `numeric` example — never reuse its content:

```json
{
  "request": "What is the approximate speed of light in vacuum in km/s?",
  "response": "299792 km/s",
  "answer_type": "numeric",
  "accepted_answers": ["300000 km/s", "2.998e5 km/s"],
  "numeric_tolerance": 0.01,
  "key_points": []
}
```

---

## if answer_type `open` example — never reuse its content:

```json
{
  "request": "Why does the sky look blue during the day?",
  "response": "Air molecules scatter short blue wavelengths of sunlight more strongly than longer red wavelengths, so blue light reaches our eyes from across the sky.",
  "answer_type": "open",
  "accepted_answers": [],
  "numeric_tolerance": null,
  "key_points": [
    "Air molecules scatter sunlight.",
    "Shorter blue wavelengths scatter more strongly than longer red wavelengths.",
    "Scattered blue light reaches the eye from across the sky."
  ]
}
```

---

## if answer_type `code` example — never reuse its content:

```json
{
  "request": "Write a Python function named square that returns the square of its argument.",
  "response": "def square(value):\n    return value * value",
  "answer_type": "code",
  "accepted_answers": [
    "def square(value):\n    return value ** 2"
  ],
  "numeric_tolerance": null,
  "key_points": [
    "Defines a function named square that accepts one argument.",
    "Returns the argument multiplied by itself or raised to the second power."
  ]
}
```
