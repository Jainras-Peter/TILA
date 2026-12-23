# OCR and Extraction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Status:** proposed. Engine choice waits for the sample comparison (Task 4).

**Goal:** Read scanned and handwritten pages, and stop skipping or mangling pages that have a text layer.

**Architecture:** Keep the per-page router: use the PDF's own text where it is good, and send only the other pages to OCR. OCR is one function, `ocr_page`, backed by a gateway provider chosen by settings.

**Tech Stack:** pypdf, pypdfium2, Pillow, the LLM gateway; Gemini API or GLM-OCR on Ollama.

**Spec:** [product plan](plan.md), [Phase 2 plan](phase2-plan.md)

## Research summary (read 2026-12-23)

| Approach | Verdict |
|---|---|
| Per-page router, vision model only for pages that need it | **Chosen.** Already built; cost and privacy stay limited to those pages |
| Send the whole PDF to Gemini | Rejected: every note leaves the machine, one failure loses the whole file |
| Docling, Marker, MinerU | Not now: heavy local models; Marker's weights carry a revenue cap. Revisit if tables or layout prove bad |
| PyMuPDF | Rejected: AGPL or commercial licence |
| Tesseract | Dropped from the comparison: built for print, and handwriting is the point |
| Gemini vision model | Candidate A. Vision LLMs lead handwriting benchmarks, though none is at human level ([WildHandBench](https://arxiv.org/pdf/2608.22959)) |
| [GLM-OCR](https://github.com/zai-org/GLM-OCR) on Ollama | Candidate B. Local, MIT model, 2.7 GB. Its pages make no handwriting claim |

**Gemini constraints** ([terms](https://ai.google.dev/gemini-api/terms), [deprecations](https://ai.google.dev/gemini-api/docs/deprecations), [pricing](https://ai.google.dev/gemini-api/docs/pricing)):

- Free tier: content is used to improve Google products and may be read by reviewers. Real students' notes need a billed project.
- The API may not be used in an app likely to be accessed by people under 18. This also covers TILA's other Gemini calls.
- `gemini-2.0-flash`, still the code and `.env.example` default, shut down on 2026-06-01. The local `.env` already uses `gemini-3.6-flash`.
- Rough cost, assuming 1,200 input and 700 output tokens a page: $0.002 a page on `gemini-3.5-flash-lite`, $0.004 on `gemini-3.6-flash` (its price doubles on 2027-01-01).

## Flow

```
upload → queue → worker
  per page:
    text layer good?  (enough text, not garbled, no large image)  → use it
    else render (≤2000 px JPEG) → ocr_page
         text                → use it
         nothing legible     → page listed as unreadable
         busy / network      → wait and retry this page; then retry the job
  → chunk → embed → store
```

## Global Constraints

- LLM and OCR calls go only through `app/ai/gateway`; settings only through `app/core/config.py`.
- Page text is data, never instructions.
- API keys never appear in a URL or a log.
- OCR never falls back to another engine silently: a private note must not leave for a service that was not chosen.
- No new Python dependency.

## Review Focus

- A printed textbook page that Gemini refuses to repeat: the page should be listed as unreadable, and the file should still finish.
- A rate limit in the middle of a long scan: finished work should not fail the file at once.
- A blank page: unreadable, with no invented text.
- A sideways phone photo with no EXIF tag: readable, or listed as unreadable.
- A two-column handwritten page: check reading order in the sample comparison.

---

### Task 1: Make the Gemini provider safe for OCR

**Files:** Modify `API/app/ai/gateway/providers/gemini/provider.py`, `API/app/ai/gateway/config.py`, `API/.env.example`; Test `API/tests/test_gateway_images.py`

**Interfaces:** Produces `LLMEmptyResponseError(provider, reason)` in `app/ai/gateway/exceptions.py`, a subclass of `LLMProviderAPIError`.

- [ ] Failing test: the request URL has no `key=`, and the header `x-goog-api-key` carries the key. (The worker logs at INFO, and httpx logs full URLs.)
- [ ] Failing test: a response with no `content.parts` (`finishReason` `RECITATION` or `SAFETY`) raises `LLMEmptyResponseError` with that reason, not `KeyError`.
- [ ] Failing test: `finishReason` `MAX_TOKENS` also raises it, so half a page is never stored as a whole one.
- [ ] Implement, and change the `gemini-2.0-flash` defaults to `gemini-3.6-flash`.
- [ ] Run `cd API && venv/bin/pytest -q tests/test_gateway_images.py`; expect pass. Commit.

### Task 2: Better page routing

**Files:** Modify `API/app/document_processing/pipeline.py`; Test `API/tests/test_extraction.py`

**Interfaces:** Produces `_needs_ocr(text: str, image_coverage: float) -> bool`; coverage is the largest image's area divided by the page area.

- [ ] Failing test: fewer than 20 characters → `True`.
- [ ] Failing test: 1,000 characters and coverage 0.5 → `True` (writing beside a long printed text is skipped today).
- [ ] Failing test: 1,000 characters and coverage 0.05 (a logo) → `False`.
- [ ] Failing test: text where over 10% of characters are U+FFFD, private-use or control characters → `True`.
- [ ] Implement with thresholds 0.3 and 0.10, replacing the 200-character rule. Coverage comes from the image objects' bounds in PDFium.
- [ ] Keep the existing rule that empty OCR output leaves the page's own text in place.
- [ ] Run `cd API && venv/bin/pytest -q tests/test_extraction.py`; expect pass. Commit.

### Task 3: Candidate B and a measurable comparison

**Files:** Create `API/app/ai/gateway/providers/ollama/provider.py`; Modify the provider factory, `API/scripts/compare_ocr.py`; Test `API/tests/test_gateway_images.py`, `API/tests/test_compare_ocr.py`

**Interfaces:** Produces provider name `"ollama"` (`POST http://localhost:11434/api/generate`, `stream: false`, base64 `images`), and `score(expected: str, actual: str) -> float` in the script.

- [ ] Failing test: the Ollama provider sends model, prompt and one base64 image, and returns `response`.
- [ ] Failing test: `score` is 1.0 for texts differing only in whitespace and case, and below 0.5 for unrelated texts (`difflib.SequenceMatcher`).
- [ ] Implement. The script runs `gemini-3.5-flash-lite`, `gemini-3.6-flash` and `glm-ocr` (prompt `Text Recognition:`), and when `<name>.txt` sits beside a sample, prints the score and seconds per page. Remove Tesseract.
- [ ] Run both test files; expect pass. Commit.

### Task 4: Compare on real notes and decide (needs the user)

- [ ] User: put 8–10 pages in `API/data/ocr-samples/`: neat and messy handwriting, a printed scan, a phone photo, a page with a diagram or formulas. Type the correct text of each into `<name>.txt`.
- [ ] User: decide whether under-18s will use TILA, and whether page images may go to Google on a billed project.
- [ ] Install candidate B: `brew install ollama`, `brew services start ollama`, `ollama pull glm-ocr` (2.7 GB download).
- [ ] Run `cd API && venv/bin/python -m scripts.compare_ocr data/ocr-samples`.
- [ ] Choose with this rule: if under-18s use it or images must stay local, GLM-OCR. Otherwise the cheapest engine scoring at least 0.95 on print and 0.90 on handwriting. These bars are a proposal.
- [ ] Record it in `docs/brain/decisions/ADR-0007-ocr-engine.md`.

### Task 5: Implement `ocr_page`

**Files:** Modify `API/app/document_processing/ocr.py`, `API/app/core/config.py`, `API/.env.example`; Create `API/tests/test_ocr.py`

**Interfaces:** Consumes Task 1's `LLMEmptyResponseError` and Task 3's providers. Produces settings `ocr_provider: str = ""` and `ocr_model: str = ""`; `ocr_page(image: bytes) -> str` is unchanged.

- [ ] Failing test: empty `ocr_provider` raises `OcrUnavailable`.
- [ ] Failing test: the configured provider is called with the configured model, temperature 0, timeout 60 and the JPEG.
- [ ] Failing test: a reply of `UNREADABLE`, or `LLMEmptyResponseError`, returns `""`.
- [ ] Failing test: a 429 then success returns the text; three transient failures raise, so the queue retries the job.
- [ ] Failing test: a 401 raises `OcrUnavailable` without retrying.
- [ ] Implement by calling `LLMProviderFactory.get_provider(...)` directly. `LLMService` would swap in the fallback model. Waits: 5 s, then 20 s.
- [ ] Prompt: transcribe exactly; keep headings and lists; tables as Markdown; formulas as LaTeX; add nothing; `UNREADABLE` if nothing is legible.
- [ ] Run `cd API && venv/bin/pytest -q`; expect pass. Commit.

### Task 6: Let students re-read unread pages

**Files:** Modify `API/app/repositories/document_repository.py` (`reset_failed`), `Web/.../NotebookDetailPage.tsx`; Test `API/tests/test_document_service.py`

- [ ] Failing test: retry is accepted for a `READY` document with non-empty `unreadablePages`, and still refused for a fully read one.
- [ ] Implement, and show Retry on those rows. Notes uploaded before OCR existed need this.
- [ ] Run `npm test` and `npm --prefix Web run check`; expect pass.
- [ ] Live check: upload one handwritten and one mixed PDF; search finds the handwritten words on the right page. Update `docs/jobs.md`, `docs/config.md` and `gaps.md`. Commit.

## Left out until needed

- Caching OCR text per page, so a retried job does not pay twice.
- Reading pages in parallel. One long scan currently holds up other uploads.
- Layout parsing for complex tables.
