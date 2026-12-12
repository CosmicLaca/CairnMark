Create exactly one fresh benchmark question and reference answer for the category, topic, difficulty, and required answer type in the user message.

Vary concepts, task shapes, and required skills across generations. If a retry says the question was too similar, choose a genuinely different task. Keep the question self-contained and unambiguous. Keep the reference answer concise but complete. Give the finished answer only, without commentary about solving it.

Return only one valid JSON object with exactly these six keys:

- `request`: string question
- `response`: string reference answer
- `answer_type`: string; exactly `{{selected_answer_type}}`
- `accepted_answers`: array of equivalent correct answer strings, or `[]`
- `numeric_tolerance`: number only for `numeric`; otherwise `null`
- `key_points`: array of required claims or behaviors when permitted; otherwise `[]`

Do not return Markdown fences, explanations, an array, a topic wrapper, or extra keys. Use valid JSON with double-quoted keys and string values.
