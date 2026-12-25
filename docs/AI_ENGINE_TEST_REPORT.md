# CivicPulse AI — AI Engine Testing Report

## 1. Overview

The CivicPulse AI Engine provides intelligent analysis of civic complaints using text classification, image recognition, severity assessment, duplicate detection and department recommendations.

This report documents the testing performed during the final testing phase.

## 2. Technology Used

- Python
- FastAPI
- Pure Python Multinomial Naive Bayes
- Ollama
- Moondream Vision Model
- Pytest

## 3. Classifier Testing

Training results:

| Metric | Result |
|---|---:|
| Training records | 160 |
| Categories | 8 |
| Vocabulary size | 376 |
| Selected test cases | 8 |
| Correct predictions | 8 |
| Test accuracy | 100% |

All eight selected test cases passed.

Note: This result applies only to the selected test examples and does not establish real-world classification accuracy.

## 4. Automated Testing Results

The automated test suite was executed using:

`python -m pytest -v`

| Test Module | Tests Passed |
|---|---:|
| Department Recommendation | 9/9 |
| Duplicate Detection | 5/5 |
| Severity Assessment | 13/13 |
| Visual Classification | 10/10 |
| **Total** | **37/37** |

Final result:

- Tests collected: 37
- Passed: 37
- Failed: 0
- Execution time: 0.36 seconds

## 5. Image Recognition Integration Test

Image recognition was tested separately using a sample image and the local Ollama service.

| Metric | Result |
|---|---|
| Model | Moondream |
| Engine | Ollama Local Vision AI |
| Image format | JPEG |
| Image size | 52,310 bytes |
| Recognition status | Successful |
| Recognized category | Road Damage |

The model successfully processed the sample image and returned a description identifying road damage.

This was a single-image integration test, not a comprehensive image-recognition accuracy evaluation.

## 6. Performance Testing

A small local benchmark was conducted using 20 classification requests.

| Metric | Result |
|---|---:|
| Average response time | 3.78 ms |
| Minimum response time | 2.69 ms |
| Maximum response time | 7.1 ms |

These measurements represent a small local test and should not be treated as production performance guarantees.

## 7. Input Validation and Error Handling

The following validation scenarios were tested:

- Missing required fields
- Empty JSON requests
- Invalid JSON
- Text below the minimum length
- Text exceeding the maximum length
- Unsupported image file types
- Images exceeding the configured size limit
- Image recognition service unavailability
- Low-confidence classification
- Classification disagreement requiring manual review

The tested invalid inputs were rejected appropriately, and fallback handling was verified for selected AI service failures.

## 8. Known Limitations

1. The training dataset contains synthetic records.
2. The classifier has not been validated against a large real-world civic complaint dataset.
3. Classification confidence scores are not calibrated probabilities.
4. Visual keyword classification uses relatively simple keyword-matching and negation logic.
5. Moondream may produce irrelevant descriptions for unrelated images.
6. Department recommendations are advisory and do not automatically assign complaints.
7. Duplicate detection depends on text similarity and may produce false positives or false negatives.
8. Severity assessment uses rule-based logic and requires real-world validation.
9. The performance benchmark uses a small sample of local requests.

## 9. Final Testing Conclusion

The CivicPulse AI Engine successfully completed 37 automated tests across four test modules.

The separate Moondream image-recognition integration test also completed successfully.

The tested components demonstrate that the current implementation works for the selected test scenarios.

Further evaluation using real-world datasets, larger test samples, calibrated confidence measurements and production-like workloads is required before making claims about operational accuracy or production readiness.

---

**Project:** CivicPulse AI
**Module:** AI Engine
**Testing Date:** 25 December 2026
**Automated Test Result:** 37 Passed, 0 Failed
