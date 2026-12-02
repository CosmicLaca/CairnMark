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

    _FASTEMBED_NAME_MAP = {
        "Qwen3-Embedding-0.6B": "Qwen/Qwen3-Embedding-0.6B",
        "embeddinggemma-300m": "google/embeddinggemma-300m",
        "nomic-embed-text-v1.5": "nomic-ai/nomic-embed-text-v1.5",
    }

    def __init__(self, app=None):
        self.app = app
        self._embedder = None
        self._embedder_model = None
        self._embedder_backend = None

    def _get_app(self):
        return self.app or current_app

    @staticmethod
    def _is_hf_local_dir(path: Path) -> bool:
        if not path.exists() or not path.is_dir():
            return False
        has_weights = any(path.glob("*.safetensors")) or any(path.glob("*.bin"))
        has_config = (path / "config.json").exists()
        return has_weights and has_config

    @staticmethod
    def _has_onnx(path: Path) -> bool:
        return path.exists() and path.is_dir() and any(path.rglob("*.onnx"))

    def _load_sentence_transformer(self, model_name, model_path):
        try:
            from sentence_transformers import SentenceTransformer
        except ImportError as exc:
            raise RuntimeError(
                "sentence-transformers is not installed. Add it to requirements.txt."
            ) from exc
        target = str(model_path) if model_path.exists() else model_name
        try:
            model = SentenceTransformer(target, trust_remote_code=True)
        except TypeError:
            model = SentenceTransformer(target)
        self._embedder = model
        self._embedder_model = model_name
        self._embedder_backend = "sentence-transformers"
        return self._embedder

    def _load_fastembed(self, model_name, model_path):
        try:
            from fastembed import TextEmbedding
        except ImportError as exc:
            raise RuntimeError(
                "fastembed is not installed. Add fastembed to requirements.txt."
            ) from exc
        candidates = []
        if model_path.exists() and self._has_onnx(model_path):
            candidates.extend([str(model_path), model_name])
        mapped = self._FASTEMBED_NAME_MAP.get(model_name)
        if mapped:
            candidates.append(mapped)
        if model_path.exists():
            candidates.append(str(model_path))
        candidates.append(model_name)
        # dedupe preserving order
        seen = set()
        uniq = []
        for c in candidates:
            if c and c not in seen:
                seen.add(c)
                uniq.append(c)
        last_error = None
        for candidate in uniq:
            try:
                model = TextEmbedding(model_name=candidate)
                self._embedder = model
                self._embedder_model = model_name
                self._embedder_backend = "fastembed"
                return self._embedder
            except Exception as exc:  # noqa: BLE001
                last_error = exc
        raise RuntimeError(
            f"Embedding model '{model_name}' could not be loaded. "
            f"Last error: {last_error}"
        )

    def _load_embedder(self, model_name):
        """Lazy-load an embedding model (sentence-transformers or FastEmbed)."""
        if not model_name:
            raise ValueError("No embedding model selected.")
        if self._embedder is not None and self._embedder_model == model_name:
            return self._embedder
        root = embedding_root(self._get_app())
        model_path = root / model_name

        # Prefer sentence-transformers for local HF/safetensors models.
        if self._is_hf_local_dir(model_path):
            try:
                return self._load_sentence_transformer(model_name, model_path)
            except Exception:
                # Fall back to FastEmbed if possible.
                if self._has_onnx(model_path) or self._FASTEMBED_NAME_MAP.get(model_name):
                    return self._load_fastembed(model_name, model_path)
                raise

        # ONNX/local or supported FastEmbed model.
        if self._has_onnx(model_path) or self._FASTEMBED_NAME_MAP.get(model_name) or not model_path.exists():
            try:
                return self._load_fastembed(model_name, model_path)
            except Exception:
                if model_path.exists():
                    return self._load_sentence_transformer(model_name, model_path)
                raise

        # Unknown local folder: try sentence-transformers, then FastEmbed.
        try:
            return self._load_sentence_transformer(model_name, model_path)
        except Exception:
            return self._load_fastembed(model_name, model_path)

    def embed_text(self, text, model_name):
        """Return embedding bytes for a single text."""
        self._load_embedder(model_name)
        text = str(text or "").strip()
        if not text:
            return b""
        if self._embedder_backend == "sentence-transformers":
            vectors = self._embedder.encode([text], normalize_embeddings=True)
            vector = vectors[0]
            try:
                vector = vector.tolist()
            except Exception:
                vector = list(vector)
            return encode_embedding(vector)
        # FastEmbed
        vectors = list(self._embedder.embed([text]))
        if not vectors:
            return b""
        vector = vectors[0]
        try:
            vector = vector.tolist()
        except Exception:
            vector = list(vector)
        return encode_embedding(vector)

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
