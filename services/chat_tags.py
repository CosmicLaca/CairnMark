"""Tag extraction and embedding-backed search helpers for chat messages."""

from __future__ import annotations

import re
import struct
from pathlib import Path

from flask import current_app


TAG_PATTERN = re.compile(r"#[\w-]{1,80}", flags=re.UNICODE)


def normalize_tags(text):
    """Return a space-separated string of unique hashtags in order."""
    found = TAG_PATTERN.findall(str(text or ""))
    seen = set()
    ordered = []
    for tag in found:
        key = tag.lower()
        if key in seen:
            continue
        seen.add(key)
        ordered.append(tag)
    return " ".join(ordered)


def parse_tags(text):
    """Return hashtags from stored text in order."""
    return TAG_PATTERN.findall(str(text or ""))


def embedding_root(app=None):
    """Return the local embedding models directory."""
    app = app or current_app
    return Path(app.root_path) / "embedding"


def discover_embedding_models(app=None):
    """List local embedding model folders under the embedding directory."""
    root = embedding_root(app)
    if not root.exists() or not root.is_dir():
        return []
    models = []
    for path in sorted(root.iterdir()):
        if path.name.startswith(".") or not path.is_dir():
            continue
        models.append({"name": path.name, "path": path.name})
    return models


def encode_embedding(vector):
    """Serialize a float embedding vector to bytes."""
    return struct.pack(f"<{len(vector)}f", *[float(value) for value in vector])


def decode_embedding(data):
    """Deserialize embedding bytes into a list of floats."""
    if not data:
        return []
    count = len(data) // 4
    return list(struct.unpack(f"<{count}f", data[: count * 4]))


class ChatTagService:
    """Generate hashtags and embeddings for assistant responses."""

    def __init__(self, app=None):
        self.app = app
        self._embedder = None
        self._embedder_model = None

    def _get_app(self):
        return self.app or current_app

    _FASTEMBED_NAME_MAP = {
        "Qwen3-Embedding-0.6B": "Qwen/Qwen3-Embedding-0.6B",
        "embeddinggemma-300m": "google/embeddinggemma-300m",
        "nomic-embed-text-v1.5": "nomic-ai/nomic-embed-text-v1.5",
    }

    def _load_embedder(self, model_name):
        """Lazy-load a FastEmbed TextEmbedding model."""
        if not model_name:
            raise ValueError("No embedding model selected.")
        if self._embedder is not None and self._embedder_model == model_name:
            return self._embedder
        try:
            from fastembed import TextEmbedding
        except ImportError as exc:
            raise RuntimeError(
                "fastembed is not installed. Add fastembed to requirements.txt."
            ) from exc
        root = embedding_root(self._get_app())
        model_path = root / model_name
        candidates = []
        if model_path.exists():
            candidates.extend([str(model_path), model_name])
        mapped = self._FASTEMBED_NAME_MAP.get(model_name)
        if mapped:
            candidates.append(mapped)
        candidates.append(model_name)
        last_error = None
        for candidate in candidates:
            try:
                self._embedder = TextEmbedding(model_name=candidate)
                self._embedder_model = model_name
                return self._embedder
            except Exception as exc:  # noqa: BLE001
                last_error = exc
        raise RuntimeError(
            f"Embedding model '{model_name}' could not be loaded by FastEmbed. "
            "Use a FastEmbed-supported ONNX model or a supported model name. "
            f"Last error: {last_error}"
        )

    def embed_text(self, text, model_name):
        """Return embedding bytes for a single text."""
        embedder = self._load_embedder(model_name)
        text = str(text or "").strip()
        if not text:
            return b""
        vectors = list(embedder.embed([text]))
        if not vectors:
            return b""
        return encode_embedding(vectors[0])

    def cosine_similarity(self, left, right):
        """Compute cosine similarity for two embedding byte vectors."""
        a = decode_embedding(left)
        b = decode_embedding(right)
        if not a or not b or len(a) != len(b):
            return 0.0
        dot = sum(x * y for x, y in zip(a, b))
        norm_a = sum(x * x for x in a) ** 0.5
        norm_b = sum(y * y for y in b) ** 0.5
        if norm_a == 0 or norm_b == 0:
            return 0.0
        return dot / (norm_a * norm_b)
