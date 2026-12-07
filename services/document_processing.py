"""Client for the configured MinerU document-processing endpoint."""

import io
import json
import time
import urllib.request
import zipfile
from urllib.parse import urlsplit


class DocumentProcessingError(RuntimeError):
    """Raised when MinerU cannot complete a document-processing stage."""


class MinerUDocumentClient:
    """Create, upload, poll, and read one MinerU document task."""

    def __init__(self, opener=None, clock=None, sleeper=None):
        self.opener = opener or urllib.request.urlopen
        self.clock = clock or time.monotonic
        self.sleeper = sleeper or time.sleep

    def is_available(self, endpoint, api_key="", timeout=3):
        """Return whether the configured API exposes a healthy HTTP endpoint."""
        endpoint = str(endpoint or "").strip().rstrip("/")
        if not endpoint:
            return False
        headers = self._api_headers(api_key)
        for url in (f"{endpoint}/v1/health", f"{endpoint}/"):
            try:
                request = urllib.request.Request(url, headers=headers)
                with self.opener(request, timeout=timeout) as response:
                    if getattr(response, "status", None) == 200:
                        return True
            except Exception:
                continue
        return False

    def process(self, endpoint, api_key, filename, content):
        """Return Markdown or extracted text from a completed MinerU task."""
        endpoint = str(endpoint or "").strip().rstrip("/")
        if not endpoint:
            raise ValueError("MinerU endpoint is not configured.")
        api_headers = self._api_headers(api_key, json_content=True)
        created = self._create_task(
            endpoint,
            api_headers,
            filename,
            len(content),
        )
        task_id, file_id, upload_url, upload_headers = self._task_upload(created)
        if self._same_origin(endpoint, upload_url) and api_key:
            upload_headers.setdefault("Authorization", f"Bearer {api_key}")
        self._upload(upload_url, upload_headers, content)
        detail = self._wait_for_result(endpoint, api_headers, task_id)
        file_detail = self._result_file(detail, file_id)
        result_url = str(file_detail.get("result_url") or "").strip()
        if not result_url:
            raise DocumentProcessingError("MinerU did not return a result.")
        result_headers = (
            self._api_headers(api_key)
            if self._same_origin(endpoint, result_url)
            else {}
        )
        result = self._read(result_url, result_headers, timeout=60, stage="result download")
        extracted = self._extract(result)
        if not extracted:
            raise DocumentProcessingError("MinerU did not return text content.")
        return extracted

    @staticmethod
    def _api_headers(api_key, *, json_content=False):
        headers = {"Content-Type": "application/json"} if json_content else {}
        api_key = str(api_key or "").strip()
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"
        return headers

    def _create_task(self, endpoint, headers, filename, size):
        payload = {"files": [{"file_name": filename, "bytes": size}]}
        request = urllib.request.Request(
            f"{endpoint}/v1/tasks",
            data=json.dumps(payload).encode("utf-8"),
            headers=headers,
            method="POST",
        )
        raw = self._read_request(request, timeout=30, stage="task creation")
        return self._json(raw, "MinerU task creation returned invalid JSON.")

    @staticmethod
    def _task_upload(created):
        task_id = str(created.get("task_id") or "").strip()
        files = created.get("files")
        if not task_id or not isinstance(files, list) or not files:
            raise DocumentProcessingError("MinerU did not return a task.")
        file_info = files[0] if isinstance(files[0], dict) else {}
        upload = file_info.get("upload")
        upload = upload if isinstance(upload, dict) else {}
        upload_url = str(upload.get("url") or "").strip()
        if not upload_url:
            raise DocumentProcessingError("MinerU did not return an upload URL.")
        headers = upload.get("headers")
        headers = dict(headers) if isinstance(headers, dict) else {}
        return task_id, str(file_info.get("file_id") or ""), upload_url, headers

    def _upload(self, url, headers, content):
        request = urllib.request.Request(
            url,
            data=content,
            headers=headers,
            method="PUT",
        )
        self._read_request(request, timeout=60, stage="upload")

    def _wait_for_result(self, endpoint, headers, task_id):
        deadline = self.clock() + 120
        detail = None
        while self.clock() < deadline:
            request = urllib.request.Request(
                f"{endpoint}/v1/tasks/{task_id}",
                headers=headers,
                method="GET",
            )
            raw = self._read_request(request, timeout=30, stage="status check")
            detail = self._json(raw, "MinerU status returned invalid JSON.")
            status = str(detail.get("status") or "").lower()
            if status in {"completed", "partial"}:
                return detail
            if status in {"failed", "canceled"}:
                break
            self.sleeper(1)
        message = "MinerU processing failed."
        if detail:
            files = detail.get("files")
            file_detail = files[0] if isinstance(files, list) and files else {}
            error = file_detail.get("error") if isinstance(file_detail, dict) else {}
            reason = error.get("message") if isinstance(error, dict) else ""
            if reason:
                message = f"{message} {reason}"
        raise DocumentProcessingError(message)

    @staticmethod
    def _result_file(detail, file_id):
        files = detail.get("files")
        if not isinstance(files, list) or not files:
            raise DocumentProcessingError("MinerU did not return file details.")
        if file_id:
            for item in files:
                if isinstance(item, dict) and str(item.get("file_id") or "") == file_id:
                    return item
        return files[0] if isinstance(files[0], dict) else {}

    def _read(self, url, headers, *, timeout, stage):
        request = urllib.request.Request(url, headers=headers, method="GET")
        return self._read_request(request, timeout=timeout, stage=stage)

    def _read_request(self, request, *, timeout, stage):
        try:
            with self.opener(request, timeout=timeout) as response:
                return response.read()
        except Exception as error:
            raise DocumentProcessingError(f"MinerU {stage} failed.") from error

    @staticmethod
    def _json(content, message):
        try:
            payload = json.loads(content.decode("utf-8"))
        except (AttributeError, UnicodeDecodeError, json.JSONDecodeError) as error:
            raise DocumentProcessingError(message) from error
        if not isinstance(payload, dict):
            raise DocumentProcessingError(message)
        return payload

    @staticmethod
    def _extract(content):
        try:
            with zipfile.ZipFile(io.BytesIO(content)) as archive:
                names = set(archive.namelist())
                if "markdown.md" in names:
                    markdown = archive.read("markdown.md").decode(
                        "utf-8",
                        errors="replace",
                    ).strip()
                    if markdown:
                        return markdown
                if "middle_json.json" not in names:
                    return ""
                middle = json.loads(
                    archive.read("middle_json.json").decode("utf-8")
                )
        except (OSError, UnicodeDecodeError, ValueError, zipfile.BadZipFile) as error:
            raise DocumentProcessingError("MinerU result parsing failed.") from error
        texts = []
        for page in middle.get("pages", []) if isinstance(middle, dict) else []:
            for block in page.get("blocks", []) if isinstance(page, dict) else []:
                if not isinstance(block, dict) or block.get("type") != "text":
                    continue
                for item in block.get("content", []):
                    if not isinstance(item, dict) or item.get("type") != "text":
                        continue
                    value = item.get("content")
                    if isinstance(value, str) and value.strip():
                        texts.append(value.strip())
        return "\n\n".join(texts).strip()

    @staticmethod
    def _same_origin(left, right):
        left_url = urlsplit(left)
        right_url = urlsplit(right)
        left_port = left_url.port or (443 if left_url.scheme == "https" else 80)
        right_port = right_url.port or (443 if right_url.scheme == "https" else 80)
        return (
            left_url.scheme.casefold(),
            (left_url.hostname or "").casefold(),
            left_port,
        ) == (
            right_url.scheme.casefold(),
            (right_url.hostname or "").casefold(),
            right_port,
        )


MINERU_DOCUMENTS = MinerUDocumentClient()
