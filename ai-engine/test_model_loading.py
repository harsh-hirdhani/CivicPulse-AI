from app.services.classification_service import ComplaintClassifier


def main():

    print("\n===================================")
    print("       AI MODEL LOADING TEST")
    print("===================================\n")

    # Create a fresh classifier instance.
    classifier = ComplaintClassifier()

    # Load the previously saved model.
    result = classifier.load_model()

    print("Loading Status:", result["success"])
    print("Message:", result["message"])
    print("Training Records:", result["training_records"])
    print("Categories:", result["categories"])

    # Test a complaint without training again.
    prediction = classifier.classify(
        "Water supply pipe damaged",
        "Clean water is leaking continuously from a broken pipeline."
    )

    print("\nCLASSIFICATION RESULT")
    print("Category:", prediction["category"])
    print("Confidence:", prediction["confidence"])
    print("Model:", prediction["model_name"])

    print("\nMODEL LOADING TEST COMPLETED!")
    print("===================================\n")


if __name__ == "__main__":
    main()