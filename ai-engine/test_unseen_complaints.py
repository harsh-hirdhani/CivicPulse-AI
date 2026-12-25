from app.services.classification_service import ComplaintClassifier


def main():

    print("\n======================================")
    print("   CIVICPULSE AI - UNSEEN TEST")
    print("======================================\n")

    classifier = ComplaintClassifier()

    result = classifier.load_model()

    print("Saved model loaded:", result["success"])

    test_cases = [
        {
            "title": "Road surface collapsed",
            "description": "A section of the street has sunk and vehicles are struggling to pass.",
            "expected": "Road Damage"
        },
        {
            "title": "Municipal waste piling up",
            "description": "The garbage collection service has ignored our neighbourhood for a week.",
            "expected": "Garbage"
        },
        {
            "title": "Broken water supply line",
            "description": "Fresh water is escaping from the underground pipe beside our house.",
            "expected": "Water Leakage"
        },
        {
            "title": "No illumination on street",
            "description": "The lamps along our residential lane remain dark after sunset.",
            "expected": "Broken Streetlight"
        },
        {
            "title": "Wastewater accumulation",
            "description": "Dirty sewage water has collected outside several houses.",
            "expected": "Drainage"
        },
        {
            "title": "Playground equipment damaged",
            "description": "The public recreation area has unsafe and damaged facilities.",
            "expected": "Public Infrastructure"
        },
        {
            "title": "Electrical supply interrupted",
            "description": "Residents have been experiencing repeated interruptions in their power supply.",
            "expected": "Electricity"
        },
        {
            "title": "Unspecified municipal concern",
            "description": "A public inconvenience requires attention from the local authorities.",
            "expected": "Other"
        }
    ]

    correct = 0

    for index, case in enumerate(test_cases, start=1):

        prediction = classifier.classify(
            case["title"],
            case["description"]
        )

        predicted = prediction["category"]

        passed = predicted == case["expected"]

        if passed:
            correct += 1

        print(f"\nTest {index}")
        print("Complaint:", case["title"])
        print("Expected:", case["expected"])
        print("Predicted:", predicted)
        print("Confidence:", prediction["confidence"])
        print("Result:", "PASS" if passed else "FAIL")

        print("--------------------------------------")

    accuracy = (correct / len(test_cases)) * 100

    print("\n========== FINAL RESULTS =============")
    print("Total Tests:", len(test_cases))
    print("Correct Predictions:", correct)
    print("Incorrect Predictions:", len(test_cases) - correct)
    print("Accuracy:", f"{accuracy:.2f}%")
    print("======================================\n")


if __name__ == "__main__":
    main()