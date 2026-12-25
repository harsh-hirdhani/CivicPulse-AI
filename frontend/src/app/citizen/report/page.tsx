"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

import { authenticatedFetch } from "@/lib/api-auth";
import { createClient } from "@/lib/supabase/client";
import ImageUpload from "./image-upload";

const categories = [
  "Road Damage",
  "Garbage",
  "Water Leakage",
  "Broken Streetlight",
  "Drainage",
  "Public Infrastructure",
  "Electricity",
  "Other",
];

type AIRecommendation = {
  success: boolean;
  category: string;
  confidence: number;
  explanation: string;
  model_name: string;
};

type DuplicateAnalysis = {
  potential_duplicate_found: boolean;
  total_matches: number;
  highest_similarity: number;
  advisory: boolean;
};

export default function ReportIssuePage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [address, setAddress] = useState("");

  // LOCATION STATES
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  const [files, setFiles] = useState<File[]>([]);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "error"
  );

  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);

  const [aiRecommendation, setAiRecommendation] =
    useState<AIRecommendation | null>(null);

  const [aiMessage, setAiMessage] = useState("");

  const [duplicateAnalysis, setDuplicateAnalysis] =
    useState<DuplicateAnalysis | null>(null);

  const [duplicateCheckError, setDuplicateCheckError] = useState("");

  // CLEAR OLD AI RESULT WHEN COMPLAINT TEXT CHANGES
  function handleTitleChange(value: string) {
    setTitle(value);
    setAiRecommendation(null);
    setAiMessage("");
    setDuplicateAnalysis(null);
    setDuplicateCheckError("");
  }

  function handleDescriptionChange(value: string) {
    setDescription(value);
    setAiRecommendation(null);
    setAiMessage("");
    setDuplicateAnalysis(null);
    setDuplicateCheckError("");
  }

  // CAPTURE CITIZEN LOCATION
  function captureCurrentLocation() {
    setLocationMessage("");

    if (!navigator.geolocation) {
      setLocationMessage(
        "Location is not supported by this browser. You can still submit your complaint."
      );
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);

        setLocationMessage("Location captured successfully!");

        setLocationLoading(false);
      },
      (error) => {
        setLatitude(null);
        setLongitude(null);

        let errorMessage =
          "Unable to capture location. You can still submit your complaint.";

        if (error.code === error.PERMISSION_DENIED) {
          errorMessage =
            "Location permission denied. You can still submit your complaint using the address.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage =
            "Your current location is unavailable. Please try again.";
        } else if (error.code === error.TIMEOUT) {
          errorMessage =
            "Location request timed out. Please try again.";
        }

        setLocationMessage(errorMessage);
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }

  // ANALYZE COMPLAINT USING AI
  async function analyzeWithAI() {
    setMessage("");
    setAiMessage("");

    if (!title.trim() || !description.trim()) {
      setAiMessage(
        "Please enter the complaint title and description first."
      );
      return;
    }

    if (title.trim().length < 5) {
      setAiMessage(
        "Complaint title must contain at least 5 characters."
      );
      return;
    }

    if (description.trim().length < 10) {
      setAiMessage(
        "Description must contain at least 10 characters."
      );
      return;
    }

    setAnalyzing(true);
    setAiRecommendation(null);

    try {
      const response = await authenticatedFetch(
        "/api/v1/ai/classify",
        {
          method: "POST",
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
          }),
        }
      );

      const data = await response.json();
      const recommendation = data.ai_recommendation;

      if (
        !data.success ||
        !recommendation ||
        !categories.includes(recommendation.category) ||
        typeof recommendation.confidence !== "number"
      ) {
        throw new Error(
          "AI returned an invalid classification result."
        );
      }

      setAiRecommendation(recommendation);

      setAiMessage(
        "AI analysis completed successfully. Review the recommendation below."
      );
    } catch (error) {
      setAiMessage(
        error instanceof Error
          ? error.message
          : "AI analysis failed. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  // ACCEPT AI RECOMMENDATION
  function acceptAIRecommendation() {
    if (!aiRecommendation) return;

    setCategory(aiRecommendation.category);

    setAiMessage(
      `AI recommendation accepted: ${aiRecommendation.category}`
    );
  }

  // KEEP CITIZEN'S ORIGINAL CATEGORY
  function keepSelectedCategory() {
    setAiRecommendation(null);

    setAiMessage(
      "AI recommendation dismissed. Your selected category is unchanged."
    );
  }

  // UPLOAD COMPLAINT IMAGES
  async function uploadComplaintImages(
    issueId: string,
    userId: string,
    selectedFiles: File[]
  ) {
    const supabase = createClient();

    const uploadedPaths: string[] = [];

    const imageRecords: {
      issue_id: string;
      user_id: string;
      storage_path: string;
      content_type: string;
      file_size: number;
    }[] = [];

    try {
      for (const file of selectedFiles) {
        const extension = file.type.split("/")[1];

        const storagePath =
          `${userId}/${issueId}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("complaint-images")
          .upload(storagePath, file, {
            contentType: file.type,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(
            `Image upload failed for ${file.name}: ${uploadError.message}`
          );
        }

        uploadedPaths.push(storagePath);

        imageRecords.push({
          issue_id: issueId,
          user_id: userId,
          storage_path: storagePath,
          content_type: file.type,
          file_size: file.size,
        });
      }

      const { error: insertError } = await supabase
        .from("issue_images")
        .insert(imageRecords);

      if (insertError) {
        throw new Error(
          `Image metadata could not be saved: ${insertError.message}`
        );
      }

      return selectedFiles.length;
    } catch (error) {
      if (uploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from("complaint-images")
          .remove(uploadedPaths);

        if (cleanupError) {
          console.error(
            "Image cleanup failed:",
            cleanupError.message
          );
        }
      }

      throw error;
    }
  }

  // CHECK POTENTIAL DUPLICATES
  async function checkForDuplicates(): Promise<boolean> {
    setCheckingDuplicates(true);
    setDuplicateAnalysis(null);
    setDuplicateCheckError("");

    try {
      const response = await authenticatedFetch(
        "/api/v1/issues/check-duplicates",
        {
          method: "POST",
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!data.success || !data.duplicate_analysis) {
        throw new Error("Invalid duplicate detection response.");
      }

      const analysis: DuplicateAnalysis = data.duplicate_analysis;

      setDuplicateAnalysis(analysis);

      return analysis.potential_duplicate_found;
    } catch (error) {
      console.error("Duplicate detection failed:", error);

      setDuplicateCheckError(
        "Duplicate checking is currently unavailable. You can still submit your complaint."
      );

      return false;
    } finally {
      setCheckingDuplicates(false);
    }
  }

  // CREATE COMPLAINT
  async function createComplaint(skipDuplicateCheck = false) {
    setMessage("");
    setDuplicateCheckError("");

    if (
      !title.trim() ||
      !description.trim() ||
      !category ||
      !address.trim()
    ) {
      setMessage("Please complete all required fields.");
      setMessageType("error");
      return;
    }

    if (title.trim().length < 5) {
      setMessage(
        "Complaint title must contain at least 5 characters."
      );
      setMessageType("error");
      return;
    }

    if (description.trim().length < 10) {
      setMessage(
        "Description must contain at least 10 characters."
      );
      setMessageType("error");
      return;
    }

    setLoading(true);

    let complaintCreated = false;

    try {
      // STEP 1: CHECK DUPLICATES BEFORE SUBMISSION
      if (!skipDuplicateCheck) {
        const duplicateFound = await checkForDuplicates();

        if (duplicateFound) {
          setLoading(false);
          return;
        }
      }

      // STEP 2: CREATE COMPLAINT THROUGH FASTAPI
      const response = await authenticatedFetch(
        "/api/v1/issues",
        {
          method: "POST",
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim(),
            category,
            address: address.trim(),
            latitude,
            longitude,
          }),
        }
      );

      const data = await response.json();

      if (!data.success || !data.issue?.id) {
        throw new Error(
          "Complaint submission could not be verified."
        );
      }

      complaintCreated = true;

      const issueId = data.issue.id;

      // SAVE SELECTED FILES BEFORE CLEARING FORM
      const selectedFiles = [...files];

      // CLEAR FORM AFTER SUCCESSFUL CREATION
      setTitle("");
      setDescription("");
      setCategory("");
      setAddress("");
      setLatitude(null);
      setLongitude(null);
      setLocationMessage("");
      setFiles([]);
      setAiRecommendation(null);
      setAiMessage("");
      setDuplicateAnalysis(null);

      // STEP 3: UPLOAD PHOTOGRAPHS
      if (selectedFiles.length > 0) {
        const supabase = createClient();

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          throw new Error(
            "Complaint submitted, but image upload could not verify your account."
          );
        }

        const uploadedCount = await uploadComplaintImages(
          issueId,
          user.id,
          selectedFiles
        );

        setMessage(
          `Complaint submitted successfully!\n` +
          `Complaint ID: ${issueId}\n` +
          `${uploadedCount} photograph(s) uploaded successfully.`
        );
      } else {
        setMessage(
          `Complaint submitted successfully!\n` +
          `Complaint ID: ${issueId}`
        );
      }

      setMessageType("success");
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setMessage(
        complaintCreated
          ? `${errorMessage}\nYour complaint was already created. Please check its details before retrying.`
          : errorMessage
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  // FORM SUBMISSION
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await createComplaint(false);
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="text-2xl font-extrabold text-blue-900"
          >
            CivicPulse <span className="text-teal-600">AI</span>
          </Link>

          <Link
            href="/citizen/dashboard"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </nav>

      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="mb-8">
          <p className="mb-2 font-semibold text-teal-600">
            CITIZEN SERVICES
          </p>

          <h1 className="text-3xl font-extrabold text-slate-900 md:text-4xl">
            Report a Civic Issue
          </h1>

          <p className="mt-3 text-slate-600">
            Help make your city better. Report an issue and our team
            will review it.
          </p>
        </div>

        <div className="mb-8 rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <h2 className="font-bold text-blue-900">
            Before submitting your complaint
          </h2>

          <p className="mt-2 text-sm leading-6 text-blue-800">
            Provide accurate information about the issue. Include its
            location and describe the problem clearly so the responsible
            department can investigate it.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
        >
          {/* COMPLAINT TITLE */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Complaint Title *
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Example: Large pothole near main road"
              maxLength={150}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Complaint Description *
            </label>

            <textarea
              value={description}
              onChange={(e) =>
                handleDescriptionChange(e.target.value)
              }
              placeholder="Explain the issue, how serious it is, and how it affects people..."
              rows={5}
              maxLength={2000}
              className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />

            <p className="mt-1 text-right text-xs text-slate-500">
              {description.length}/2000 characters
            </p>
          </div>

          {/* AI CLASSIFICATION */}
          <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5">
            <h2 className="text-lg font-bold text-violet-950">
              CivicPulse AI Classification
            </h2>

            <p className="mt-2 text-sm leading-6 text-violet-800">
              Let our AI analyze your complaint and recommend
              the most suitable issue category.
            </p>

            <button
              type="button"
              onClick={analyzeWithAI}
              disabled={analyzing || loading}
              className="mt-4 rounded-xl bg-violet-700 px-6 py-3 font-bold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {analyzing
                ? "Analyzing Complaint..."
                : "✦ Analyze Complaint with AI"}
            </button>

            {aiMessage && (
              <p className="mt-3 text-sm text-violet-900">
                {aiMessage}
              </p>
            )}

            {aiRecommendation && (
              <div className="mt-5 rounded-xl border border-violet-200 bg-white p-5">
                <h3 className="font-bold text-slate-900">
                  AI Recommendation
                </h3>

                <p className="mt-3 text-2xl font-extrabold text-violet-800">
                  {aiRecommendation.category}
                </p>

                <p className="mt-3 text-sm font-semibold text-green-700">
                  Confidence:{" "}
                  {(aiRecommendation.confidence * 100).toFixed(2)}%
                </p>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {aiRecommendation.explanation}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Model: {aiRecommendation.model_name}
                </p>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={acceptAIRecommendation}
                    disabled={
                      loading ||
                      category === aiRecommendation.category
                    }
                    className="rounded-lg bg-green-700 px-5 py-3 text-sm font-bold text-white hover:bg-green-800 disabled:opacity-50"
                  >
                    Use AI Recommendation
                  </button>

                  <button
                    type="button"
                    onClick={keepSelectedCategory}
                    disabled={loading}
                    className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Keep My Selected Category
                  </button>
                </div>
              </div>
            )}

            <p className="mt-4 text-xs leading-5 text-violet-800">
              AI provides suggestions only. You remain in control
              of your complaint category.
            </p>
          </div>

          {/* CATEGORY */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Issue Category *
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            >
              <option value="">Select issue category</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* ADDRESS */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Issue Location / Address *
            </label>

            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter the complete address where the issue exists..."
              rows={3}
              maxLength={500}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              required
            />
          </div>

          {/* CURRENT LOCATION */}
          <div className="rounded-2xl border border-teal-200 bg-teal-50 p-5">
            <h2 className="font-bold text-teal-950">
              📍 Capture Exact Location
            </h2>

            <p className="mt-2 text-sm leading-6 text-teal-800">
              Capture your current geographical coordinates to help
              municipal authorities locate the reported issue.
            </p>

            <button
              type="button"
              onClick={captureCurrentLocation}
              disabled={locationLoading || loading}
              className="mt-4 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-50"
            >
              {locationLoading
                ? "Capturing Location..."
                : "📍 Use My Current Location"}
            </button>

            {locationMessage && (
              <p className="mt-3 text-sm font-medium text-teal-900">
                {locationMessage}
              </p>
            )}

            {latitude !== null && longitude !== null && (
              <div className="mt-4 rounded-lg bg-white p-3 text-sm text-slate-700">
                <p>
                  <strong>Latitude:</strong> {latitude}
                </p>

                <p>
                  <strong>Longitude:</strong> {longitude}
                </p>

                <p className="mt-2 text-xs text-green-700">
                  Location coordinates are ready to submit.
                </p>
              </div>
            )}

            <p className="mt-3 text-xs text-teal-800">
              Location access is optional. You can submit your complaint
              without sharing your current coordinates.
            </p>
          </div>

          {/* IMAGE UPLOAD */}
          <ImageUpload
            files={files}
            onChange={setFiles}
            disabled={loading || analyzing}
          />

          {/* DUPLICATE WARNING */}
          {duplicateAnalysis?.potential_duplicate_found && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-5">
              <h2 className="text-lg font-bold text-amber-900">
                ⚠ Potential Duplicate Complaint
              </h2>

              <p className="mt-2 text-sm leading-6 text-amber-900">
                CivicPulse AI found existing complaints with similar
                descriptions. Please review your complaint before
                submitting.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-white p-3">
                  <p className="text-xs text-slate-500">
                    Potential matches
                  </p>

                  <p className="mt-1 text-xl font-bold text-amber-800">
                    {duplicateAnalysis.total_matches}
                  </p>
                </div>

                <div className="rounded-lg bg-white p-3">
                  <p className="text-xs text-slate-500">
                    Highest similarity
                  </p>

                  <p className="mt-1 text-xl font-bold text-amber-800">
                    {Number(
                      duplicateAnalysis.highest_similarity
                    ).toFixed(2)}%
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-5 text-amber-800">
                Similarity is based on complaint text and does not
                confirm that both complaints concern the same issue.
                Duplicate detection is advisory only.
              </p>

              <button
                type="button"
                onClick={() => createComplaint(true)}
                disabled={loading || checkingDuplicates}
                className="mt-5 w-full rounded-xl bg-amber-700 px-6 py-3 font-bold text-white hover:bg-amber-800 disabled:opacity-50"
              >
                {loading
                  ? "Submitting Complaint..."
                  : "Submit Anyway →"}
              </button>

              <button
                type="button"
                onClick={() => setDuplicateAnalysis(null)}
                disabled={loading}
                className="mt-3 w-full rounded-xl border border-amber-400 px-6 py-3 font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
              >
                Review and Edit Complaint
              </button>
            </div>
          )}

          {/* DUPLICATE CHECK ERROR */}
          {duplicateCheckError && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
              {duplicateCheckError}
            </div>
          )}

          {/* SUBMISSION MESSAGE */}
          {message && (
            <div
              className={
                "whitespace-pre-line rounded-xl border p-4 text-sm " +
                (messageType === "success"
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-red-200 bg-red-50 text-red-800")
              }
            >
              {message}
            </div>
          )}

          {/* BUTTONS */}
          <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <button
              type="submit"
              disabled={loading || analyzing || checkingDuplicates}
              className="rounded-xl bg-blue-700 px-8 py-3 font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {checkingDuplicates
                ? "Checking Existing Complaints..."
                : loading
                  ? "Submitting Complaint..."
                  : "Submit Complaint →"}
            </button>

            <Link
              href="/citizen/dashboard"
              className="rounded-xl border border-slate-300 px-8 py-3 text-center font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          CivicPulse AI — Making Cities Smarter, One Report at a Time.
        </p>
      </section>
    </main>
  );
}