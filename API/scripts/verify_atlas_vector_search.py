"""Run from API with: python -m scripts.verify_atlas_vector_search --database DB."""

import argparse
import sys
import time
from uuid import uuid4

from pymongo import MongoClient
from pymongo.errors import OperationFailure, PyMongoError
from pymongo.operations import SearchIndexModel

from app.core.config import get_settings

INDEX_NAME = "phase0VectorSearch"
FIXTURE = [
    {
        "_id": "target",
        "userId": "studentA",
        "notebookId": "physics",
        "text": "Force equals mass times acceleration.",
        "embedding": [1.0, 0.0],
    },
    {
        "_id": "otherTopic",
        "userId": "studentA",
        "notebookId": "physics",
        "text": "Light reflects at the same angle at which it strikes a mirror.",
        "embedding": [0.0, 1.0],
    },
    {
        "_id": "otherNotebook",
        "userId": "studentA",
        "notebookId": "math",
        "text": "Acceleration is the derivative of velocity.",
        "embedding": [1.0, 0.0],
    },
    {
        "_id": "otherUser",
        "userId": "studentB",
        "notebookId": "physics",
        "text": "Net force determines how quickly velocity changes.",
        "embedding": [1.0, 0.0],
    },
]


def search(collection, scope=None):
    stage = {
        "index": INDEX_NAME,
        "path": "embedding",
        "queryVector": [1.0, 0.0],
        "exact": True,
        "limit": len(FIXTURE),
    }
    if scope is not None:
        stage["filter"] = scope
    return [
        row["_id"]
        for row in collection.aggregate(
            [{"$vectorSearch": stage}, {"$project": {"_id": 1}}],
            maxTimeMS=5_000,
        )
    ]


def verify(collection):
    collection.insert_many(FIXTURE)
    collection.create_search_index(
        SearchIndexModel(
            name=INDEX_NAME,
            type="vectorSearch",
            definition={
                "fields": [
                    {
                        "type": "vector",
                        "path": "embedding",
                        "numDimensions": 2,
                        "similarity": "cosine",
                    },
                    {"type": "filter", "path": "userId"},
                    {"type": "filter", "path": "notebookId"},
                ],
            },
        )
    )
    expected = {row["_id"] for row in FIXTURE}
    deadline = time.monotonic() + 120
    while time.monotonic() < deadline:
        index = next(collection.list_search_indexes(name=INDEX_NAME), {})
        if index.get("status") == "FAILED":
            raise RuntimeError("Atlas reported that the vector index build failed.")
        if index.get("queryable") and set(search(collection)) == expected:
            break
        time.sleep(2)
    else:
        raise RuntimeError("The index did not return every fixture passage within 120 seconds.")

    scoped = search(collection, {"userId": "studentA", "notebookId": "physics"})
    if scoped != ["target", "otherTopic"]:
        raise RuntimeError("Scoped retrieval returned an unexpected passage or ranking.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--database", required=True, help="Dedicated TILA development database")
    args = parser.parse_args()
    uri = get_settings().mongodb_uri
    collection_name = f"phase0VectorProbe_{uuid4().hex}"
    try:
        with MongoClient(uri, serverSelectionTimeoutMS=5_000, timeoutMS=10_000) as client:
            client.admin.command("ping")
            print("Connected to MongoDB. Creating the isolated probe collection.", flush=True)
            print(f"Probe namespace: {args.database}.{collection_name}", flush=True)
            collection = client[args.database].create_collection(collection_name)
            try:
                verify(collection)
            finally:
                collection.drop()
    except OperationFailure as exc:
        print(f"Atlas probe command failed (MongoDB error code {exc.code}).", file=sys.stderr)
        return 1
    except PyMongoError as exc:
        print(f"Atlas probe failed ({type(exc).__name__}).", file=sys.stderr)
        return 1
    except RuntimeError as exc:
        print(str(exc), file=sys.stderr)
        return 1

    print("PASS: relevance and scope verified. The probe collection was removed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
