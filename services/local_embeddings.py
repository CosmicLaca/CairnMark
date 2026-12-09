"""Safe, reproducible in-process embeddings from local model directories."""

from __future__ import annotations

import hashlib
import importlib.metadata
from pathlib import Path
from threading import RLock

import numpy as np
from flask import current_app


class LocalEmbeddingError(RuntimeError):
    """Raised when a selected local embedding model cannot be used safely."""


class LocalEmbeddingService:
    """Load one local Sentence Transformer and embed normalized text batches."""

    def __init__(self, app=None):
        self.app = app
        self._lock = RLock()
        self._model = None
        self._model_name = None
        self._model_path = None
        self._metadata = None

    def _get_app(self):
        return self.app or current_app

    def _resolve_model_path(self, model_name):
        name = str(model_name or "").strip()
        if not name or Path(name).name != name:
            raise LocalEmbeddingError("Select a valid local embedding model.")
        root = (Path(self._get_app().root_path) / "embedding").resolve()
        path = (root / name).resolve()
        if path.parent != root or not path.is_dir():
            raise LocalEmbeddingError(
                f"Local embedding model '{name}' is not available."
            )
        return name, path

    @staticmethod
    def _model_hash(model_path):
        digest = hashlib.sha256()
        included = []
        allowed_names = {
            "config.json",
            "config_sentence_transformers.json",
            "modules.json",
            "sentence_bert_config.json",
            "special_tokens_map.json",
            "tokenizer.json",
            "tokenizer_config.json",
        }
        for path in sorted(model_path.rglob("*")):
            if not path.is_file():
                continue
            if path.name not in allowed_names and path.suffix not in {
                ".bin",
                ".model",
                ".safetensors",
            }:
                continue
            relative = path.relative_to(model_path).as_posix()
            included.append(relative)
            digest.update(relative.encode("utf-8"))
            digest.update(str(path.stat().st_size).encode("ascii"))
            with path.open("rb") as source:
                for chunk in iter(lambda: source.read(1024 * 1024), b""):
                    digest.update(chunk)
        if not included:
            raise LocalEmbeddingError(
                f"Embedding model '{model_path.name}' has no usable model files."
            )
        return digest.hexdigest(), included

    def _load(self, model_name):
        name, path = self._resolve_model_path(model_name)
        if self._model is not None and self._model_name == name:
            return self._model
        try:
            import torch
            from sentence_transformers import SentenceTransformer
        except ImportError as error:
            raise LocalEmbeddingError(
                "Local embedding evaluation requires sentence-transformers, "
                "torch, and numpy."
            ) from error

        try:
            model = SentenceTransformer(
                str(path),
                device="cpu",
                local_files_only=True,
                trust_remote_code=False,
                model_kwargs={"dtype": torch.float32},
            )
        except Exception as error:
            raise LocalEmbeddingError(
                f"Embedding model '{name}' could not be loaded locally: {error}"
            ) from error

        model_hash, hash_files = self._model_hash(path)
        self._model = model
        self._model_name = name
        self._model_path = path
        self._metadata = {
            "name": name,
            "model_hash": model_hash,
            "hash_files": hash_files,
            "backend": "sentence-transformers",
            "device": "cpu",
            "dtype": "float32",
            "normalize_embeddings": True,
            "sentence_transformers_version": importlib.metadata.version(
                "sentence-transformers"
            ),
            "transformers_version": importlib.metadata.version("transformers"),
            "torch_version": str(torch.__version__),
            "numpy_version": str(np.__version__),
        }
        return model

    def embed(self, texts, model_name, batch_size=16):
        """Return an L2-normalized float32 matrix for non-empty local texts."""
        prepared = [str(text or "").strip() for text in texts]
        if not prepared or any(not text for text in prepared):
            raise LocalEmbeddingError("Embedding input must contain non-empty text.")
        with self._lock:
            model = self._load(model_name)
            try:
                vectors = model.encode(
                    prepared,
                    batch_size=batch_size,
                    normalize_embeddings=True,
                    convert_to_numpy=True,
                    show_progress_bar=False,
                )
            except Exception as error:
                raise LocalEmbeddingError(
                    f"Embedding model '{self._model_name}' failed: {error}"
                ) from error
        matrix = np.asarray(vectors, dtype=np.float32)
        if matrix.ndim != 2 or matrix.shape[0] != len(prepared):
            raise LocalEmbeddingError(
                "The embedding backend returned an invalid shape."
            )
        if not np.isfinite(matrix).all():
            raise LocalEmbeddingError("The embedding backend returned invalid values.")
        norms = np.linalg.norm(matrix, axis=1, keepdims=True)
        if np.any(norms <= 0):
            raise LocalEmbeddingError("The embedding backend returned a zero vector.")
        return matrix / norms

    def metadata(self, model_name):
        """Return the loaded model identity and reproducibility metadata."""
        with self._lock:
            self._load(model_name)
            return dict(self._metadata)
