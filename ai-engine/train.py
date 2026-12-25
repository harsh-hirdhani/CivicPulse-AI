from app.services.classification_service import complaint_classifier


def main():

    print("\n===================================")
    print("       CIVICPULSE AI TRAINING")
    print("===================================\n")

    result = complaint_classifier.train()

    print("Training Status:", result["success"])
    print("Message:", result["message"])
    print("Training Records:", result["training_records"])
    print("Categories:", result["categories"])
    print("Vocabulary Size:", result["vocabulary_size"])

    save_result = complaint_classifier.save_model()

    print("\nModel Saving Status:", save_result["success"])
    print("Message:", save_result["message"])
    print("Saved Location:", save_result["model_path"])

    print("\nAI MODEL TRAINING AND SAVING COMPLETED!")
    print("===================================\n")


if __name__ == "__main__":
    main()