import csv
import json
import math
import re

from collections import Counter, defaultdict

from app.core.config import (
    DATASET_DIR,
    MODEL_DIR,
    SUPPORTED_CATEGORIES,
    CLASSIFICATION_CONFIDENCE_THRESHOLD
)


class ComplaintClassifier:

    def __init__(self):

        self.dataset_path = DATASET_DIR / "complaints.csv"
        self.model_path = MODEL_DIR / "complaint_model.json"

        self.vocabulary = set()
        self.word_counts = defaultdict(Counter)
        self.category_counts = Counter()

        self.total_documents = 0
        self.is_trained = False
        self.alpha = 1.0

        self.stop_words = {
            "the", "is", "a", "an", "and", "or",
            "to", "of", "in", "on", "for", "our",
            "there", "has", "have", "been", "are",
            "from", "near", "with", "it", "this",
            "that", "be", "by", "at"
        }

        # VISUAL KEYWORD PRIORITY
        self.visual_keywords = {

            "Road Damage": [
                "pothole",
                "potholes",
                "crack",
                "cracks",
                "road damage",
                "damaged road",
                "broken road",
                "road surface",
                "asphalt damage",
                "sinkhole"
            ],

            "Garbage": [
                "garbage",
                "rubbish",
                "trash",
                "litter",
                "waste",
                "dump",
                "dumping"
            ],

            "Water Leakage": [
                "water leak",
                "water leakage",
                "leaking pipe",
                "leaking water pipe",
                "leaking water",
                "burst pipe",
                "pipe leakage",
                "water flowing from pipe",
                "broken water pipe"
            ],

            "Broken Streetlight": [
                "broken streetlight",
                "damaged streetlight",
                "street light",
                "streetlight",
                "lamp post",
                "broken lamp"
            ],

            "Drainage": [
                "blocked drain",
                "drainage",
                "open drain",
                "clogged drain",
                "sewer blockage",
                "waterlogging",
                "water logging"
            ],

            "Public Infrastructure": [
                "damaged footpath",
                "broken footpath",
                "damaged sidewalk",
                "broken bridge",
                "damaged public property"
            ],

            "Electricity": [
    "electric pole",
    "exposed wire",
    "exposed wires",
    "exposed electrical wire",
    "exposed electrical wires",
    "electrical wires",
    "broken electric wire",
    "damaged transformer",
    "electrical pole"
],

"Other": [
    "stray dog",
    "stray dogs",
    "stray animal",
    "stray animals",
    "street dog",
    "street dogs",
    "animal on road",
    "dead animal",
    "abandoned vehicle",
    "noise pollution",
    "illegal parking",
    "missing signboard"
]
        }

    # ==========================================
    # TOKENIZATION
    # ==========================================

    def tokenize(self, text: str):

        words = re.findall(r"[a-zA-Z]+", text.lower())

        return [
            word for word in words
            if word not in self.stop_words
        ]

    # ==========================================
    # MODEL TRAINING
    # ==========================================

    def train(self):

        if not self.dataset_path.exists():
            raise FileNotFoundError(
                "Complaint training dataset not found."
            )

        with open(
            self.dataset_path,
            "r",
            encoding="utf-8-sig",
            newline=""
        ) as file:

            reader = csv.DictReader(file)

            required = {"title", "description", "category"}

            if not required.issubset(reader.fieldnames or []):
                raise ValueError(
                    "Training dataset has missing columns."
                )

            rows = list(reader)

        if not rows:
            raise ValueError("Training dataset is empty.")

        self.vocabulary.clear()
        self.word_counts.clear()
        self.category_counts.clear()
        self.total_documents = 0

        for row in rows:

            title = row["title"].strip()
            description = row["description"].strip()
            category = row["category"].strip()

            if not title or not description or not category:
                raise ValueError(
                    "Training dataset contains empty values."
                )

            if category not in SUPPORTED_CATEGORIES:
                raise ValueError(
                    f"Unsupported category: {category}"
                )

            tokens = self.tokenize(
                f"{title} {description}"
            )

            self.vocabulary.update(tokens)
            self.category_counts[category] += 1
            self.word_counts[category].update(tokens)
            self.total_documents += 1

        if len(self.category_counts) < 2:
            raise ValueError(
                "At least two categories are required."
            )

        self.is_trained = True

        return {
            "success": True,
            "message": "Complaint classifier trained successfully.",
            "training_records": self.total_documents,
            "categories": len(self.category_counts),
            "vocabulary_size": len(self.vocabulary)
        }

    # ==========================================
    # SAVE MODEL
    # ==========================================

    def save_model(self):

        if not self.is_trained:
            raise RuntimeError(
                "Train the model before saving."
            )

        MODEL_DIR.mkdir(
            parents=True,
            exist_ok=True
        )

        model_data = {
            "version": "1.0.0",
            "total_documents": self.total_documents,
            "vocabulary": sorted(self.vocabulary),
            "category_counts": dict(self.category_counts),
            "word_counts": {
                category: dict(counts)
                for category, counts in self.word_counts.items()
            },
            "alpha": self.alpha
        }

        with open(
            self.model_path,
            "w",
            encoding="utf-8"
        ) as file:

            json.dump(
                model_data,
                file,
                indent=4
            )

        return {
            "success": True,
            "message": "AI model saved successfully.",
            "model_path": str(self.model_path)
        }

    # ==========================================
    # LOAD MODEL
    # ==========================================

    def load_model(self):

        if not self.model_path.exists():
            raise FileNotFoundError(
                "Saved AI model not found. Train the model first."
            )

        with open(
            self.model_path,
            "r",
            encoding="utf-8"
        ) as file:

            model_data = json.load(file)

        if model_data.get("version") != "1.0.0":
            raise ValueError(
                "Unsupported model version."
            )

        self.total_documents = int(
            model_data["total_documents"]
        )

        self.vocabulary = set(
            model_data["vocabulary"]
        )

        self.category_counts = Counter(
            model_data["category_counts"]
        )

        self.word_counts = defaultdict(
            Counter,
            {
                category: Counter(counts)
                for category, counts
                in model_data["word_counts"].items()
            }
        )

        self.alpha = float(
            model_data["alpha"]
        )

        self.is_trained = True

        return {
            "success": True,
            "message": "Saved AI model loaded successfully.",
            "training_records": self.total_documents,
            "categories": len(self.category_counts)
        }

    # ==========================================
    # TEXT CLASSIFICATION
    # ==========================================

    def classify(self, title: str, description: str):

        if not self.is_trained:
            raise RuntimeError(
                "AI model has not been trained or loaded."
            )

        tokens = self.tokenize(
            f"{title} {description}"
        )

        vocabulary_size = max(
            len(self.vocabulary), 1
        )

        scores = {}

        for category, document_count in self.category_counts.items():

            prior = math.log(
                document_count / self.total_documents
            )

            total_words = sum(
                self.word_counts[category].values()
            )

            denominator = (
                total_words + self.alpha * vocabulary_size
            )

            score = prior

            for word in tokens:

                word_count = self.word_counts[category][word]

                probability = (
                    word_count + self.alpha
                ) / denominator

                score += math.log(probability)

            scores[category] = score

        predicted_category = max(
            scores,
            key=scores.get
        )

        max_score = max(scores.values())

        exp_scores = {
            category: math.exp(score - max_score)
            for category, score in scores.items()
        }

        total_score = sum(
            exp_scores.values()
        )

        confidence = (
            exp_scores[predicted_category] / total_score
        )

        # LOW CONFIDENCE DETECTION

        manual_review_required = (
            confidence < CLASSIFICATION_CONFIDENCE_THRESHOLD
        )

        explanation = (
            f"The complaint text most closely matches "
            f"the {predicted_category} category."
        )

        if manual_review_required:

            explanation = (
                "The AI prediction has low confidence. "
                "Manual verification is required."
            )

        return {
            "success": True,
            "category": predicted_category,
            "confidence": round(confidence, 4),
            "explanation": explanation,
            "model_name": "CivicPulse Pure Python Naive Bayes",
            "manual_review_required": manual_review_required
        }

    # ==========================================
    # VISUAL DESCRIPTION CLASSIFICATION
    # ==========================================

    def classify_visual_description(self, description: str):

        if not self.is_trained:
            raise RuntimeError(
                "AI model has not been trained or loaded."
            )

        text = description.lower()

        negative_words = {
            "no",
            "not",
            "without",
            "none",
            "absent",
            "missing"
        }

        matched_categories = {}

        # MATCH VISUAL KEYWORDS

        for category, keywords in self.visual_keywords.items():

            if category not in self.category_counts:
                continue

            matches = []

            for keyword in keywords:

                pattern = (
                    r"(?<![a-zA-Z])"
                    + re.escape(keyword)
                    + r"(?![a-zA-Z])"
                )

                for match in re.finditer(pattern, text):

                    clause_start = max(
                        text.rfind(",", 0, match.start()),
                        text.rfind(";", 0, match.start()),
                        text.rfind(".", 0, match.start())
                    )

                    clause = text[
                        clause_start + 1:match.start()
                    ]

                    clause_parts = re.split(
                        r"\b(?:but|however|although)\b",
                        clause
                    )

                    current_context = clause_parts[-1]

                    context_words = re.findall(
                        r"[a-zA-Z]+",
                        current_context
                    )

                    previous_words = context_words[-3:]

                    is_negated = any(
                        word in negative_words
                        for word in previous_words
                    )

                    if not is_negated:
                        matches.append(keyword)
                        break

            if matches:
                matched_categories[category] = matches

              # NO VISUAL EVIDENCE

        if not matched_categories:

            # Check whether known visual keywords were explicitly negated

            has_negated_keyword = False

            for keywords in self.visual_keywords.values():

                for keyword in keywords:

                    pattern = (
                        r"(?<![a-zA-Z])"
                        + re.escape(keyword)
                        + r"(?![a-zA-Z])"
                    )

                    for match in re.finditer(pattern, text):

                        clause_start = max(
                            text.rfind(",", 0, match.start()),
                            text.rfind(";", 0, match.start()),
                            text.rfind(".", 0, match.start())
                        )

                        clause = text[
                            clause_start + 1:match.start()
                        ]

                        clause_parts = re.split(
                            r"\b(?:but|however|although)\b",
                            clause
                        )

                        current_context = clause_parts[-1]

                        context_words = re.findall(
                            r"[a-zA-Z]+",
                            current_context
                        )

                        if any(
                            word in negative_words
                            for word in context_words[-3:]
                        ):
                            has_negated_keyword = True
                            break

                    if has_negated_keyword:
                        break

                if has_negated_keyword:
                    break

            if has_negated_keyword:

                return {
                    "success": True,
                    "category": None,
                    "confidence": 0.0,
                    "explanation": (
                        "Visual keywords were found in a negative context. "
                        "No positive civic issue was identified."
                    ),
                    "model_name": "CivicPulse Visual Keyword Priority",
                    "classification_method": "Negative context detection",
                    "manual_review_required": True
                }

            result = self.classify(
                title="Visual observation",
                description=description
            )

            result["classification_method"] = (
                "Naive Bayes fallback"
            )

            result["manual_review_required"] = True

            return result
                # MULTIPLE CATEGORY DETECTION

        if len(matched_categories) > 1:

            return {
                "success": True,
                "category": None,
                "confidence": 0.0,
                "explanation": (
                    "Multiple civic issue categories were detected. "
                    "Manual review is required."
                ),
                "model_name": "CivicPulse Visual Keyword Priority",
                "classification_method": "Visual keyword matching",
                "manual_review_required": True,
                "matched_categories": matched_categories
            }

        # SINGLE CATEGORY

        predicted_category = next(
            iter(matched_categories)
        )

        matched_keywords = matched_categories[
            predicted_category
        ]

        return {
            "success": True,
            "category": predicted_category,
            "confidence": 0.75,
            "explanation": (
                f"Visual indicators suggest {predicted_category}: "
                f"{', '.join(matched_keywords)}."
            ),
            "model_name": "CivicPulse Visual Keyword Priority",
            "classification_method": "Visual keyword matching",
            "manual_review_required": False,
            "matched_keywords": matched_keywords
        }