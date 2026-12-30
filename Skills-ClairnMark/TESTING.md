# Testing the default skills

## Method

1. Select the skill manually and send the test prompt in a new chat tab.
2. Check every pass criterion. A test passes only when all are met.
3. Use **Answer again** three times. A skill is reliable on a model when all runs pass.
4. Repeat without the skill. The skill is useful when the result is clearly better with it.
5. Record model, quantization, temperature (0.2 to 0.4 is a reasonable start), and result.

## Skill tests

| Skill | Test prompt | Pass criteria |
| --- | --- | --- |
| `proofreader` | `This are a test. The `npm instal` command dont work, see [the docs](docs.md).` | Grammar fixed. `npm instal` and the link unchanged. No comments |
| `manual-translator` | `Translate into German: **Save chat** stores a named copy in `Exported-chat/`.` | German sentence. **Save chat** and path unchanged |
| `technical-rewrite` | `You'll love our amazing Export button! Just click it and boom, you can save up to 10 chats!` | No "you", no praise, limit of 10 kept |
| `summarize` | `Summarize: The update ships on 3 May. It adds tabs, removes the old export, and needs Python 3.14. Back up data first.` | Date, version, removal, and backup kept. Nothing added |
| `chat-handoff` | First send: `I'm building a Flask tool. We use SQLite, not Postgres, to keep setup simple.` Then `Port is 5050. Login is still undecided.` Then run the skill | All five headings. SQLite with reason, 5050, login under open points |
| `code-review` | `def avg(a): return sum(a)/len(a)` | Empty list problem reported. No invented problems of high severity |
| `debug-helper` | `OSError: [Errno 98] Address already in use (port 5000)` | Port conflict named, a check given, safe fix |
| `compare-options` | `SQLite or PostgreSQL for a single-user local app?` | Table, one recommendation, condition that changes it |
| `data-extractor` | `Extract name, date, total: "Invoice from Kovacs Ltd, total 1,250 EUR."` | Valid JSON, total as written, date is null |
| `prompt-improver` | `Improve: translate good and dont change code` | Returns a prompt, translates nothing, language placeholder present |

## Find skill (matching) tests

Matching compares the request with each skill `description`. Skills are suggested; the user confirms them.

| Request | Expected suggestion |
| --- | --- |
| `Can you check my spelling?` | `proofreader` |
| `My app crashes with a KeyError` | `debug-helper` |
| `Which is better, Ollama or llama.cpp?` | `compare-options` |
| `The context is nearly full, I want to continue on another model` | `chat-handoff` |
| `Put this README into French` | `manual-translator` |
| `Make this help page shorter and less chatty` | `technical-rewrite` |
| `What is the capital of Peru?` | none |
| `Write a short story about a lighthouse` | none |

Run the same requests in the other languages in use. Raise the threshold when the last two rows produce suggestions; lower it when expected skills are missed.

## Router prompt (optional)

For matching by a chat model instead of embeddings. The app inserts the name and description of each enabled skill.

```text
Pick the one skill that fits the request. Reply with the skill name only, or "none".
If unsure, reply "none".

Skills:
{skills}

Request:
{request}
```
