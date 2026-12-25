from app.services.classification_service import ComplaintClassifier


def main():

    print("\n===================================")
    print("    CIVICPULSE AI CLASSIFIER TEST")
    print("===================================\n")

    classifier = ComplaintClassifier()

    print("Training classifier...")

    training_result = classifier.train()

    print("Training successful:", training_result)

    test_cases = [
        {
            "title": "Large pothole on road",
            "description": "A deep pothole is damaging vehicles on the main road.",
            "expected": "Road Damage"
        },
        {
            "title": "Garbage overflowing",
            "description": "Waste is spreading across the street because bins are full.",
            "expected": "Garbage"
        },
        {
            "title": "Water pipeline broken",
            "description": "Water is continuously leaking from a damaged supply pipe.",
            "expected": "Water Leakage"
        },
        {
            "title": "Streetlight not working",
            "description": "The streetlight is not working and the road is dark.",
            "expected": "Broken Streetlight"
        },
        {
            "title": "Drainage blockage",
            "description": "Dirty water is overflowing from the blocked drain.",
            "expected": "Drainage"
        },
        {
            "title": "Damaged park bench",
            "description": "The public bench in the park is broken.",
            "expected": "Public Infrastructure"
        },
        {
            "title": "Electricity problem",
            "description": "Our locality has frequent power cuts and no electricity.",
            "expected": "Electricity"
        },
        {
            "title": "Unknown public problem",
            "description": "There is an unidentified civic issue in our locality.",
            "expected": "Other"
        }
    ]

    correct = 0

    for index, case in enumerate(test_cases, start=1):

        result = classifier.classify(
            case["title"],
            case["description"]
        )

        predicted = result["category"]

        is_correct = predicted == case["expected"]

        if is_correct:
            correct += 1

        print(f"\nTest {index}")
        print("Complaint:", case["title"])
        print("Expected:", case["expected"])
        print("Predicted:", predicted)
        print("Confidence:", result["confidence"])
        print("Result:", "PASS" if is_correct else "FAIL")
        print("-----------------------------------")

    accuracy = (correct / len(test_cases)) * 100

    print("\n========== FINAL RESULTS ==========")
    print("Total Tests:", len(test_cases))
    print("Correct Predictions:", correct)
    print("Accuracy:", f"{accuracy:.2f}%")
    print("===================================\n")


if __name__ == "__main__":
    main()