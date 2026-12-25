"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { authenticatedFetch } from "@/lib/api-auth";

export default function APIConnectionTestPage() {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  // TEST API CONNECTION
  async function testConnection() {
    setLoading(true);
    setResult("");

    try {
      const supabase = createClient();

      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) throw new Error(error.message);

      if (!session?.access_token) {
        throw new Error("No active Supabase login session found.");
      }

      const response = await authenticatedFetch("/api/v1/issues");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "API connection failed.");
      }

      setResult(
        `SUCCESS!\n\nSupabase session: Active\nFastAPI: Connected\nTotal issues: ${data.total}\n\n${JSON.stringify(
          data.issues,
          null,
          2
        )}`
      );
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Unknown error."
      );
    } finally {
      setLoading(false);
    }
  }

  // CREATE TEST COMPLAINT
  async function createTestComplaint() {
    setLoading(true);
    setResult("Creating test complaint...");

    try {
      const response = await authenticatedFetch("/api/v1/issues", {
        method: "POST",
        body: JSON.stringify({
          title: "Test pothole report",
          description:
            "Testing complaint creation through the CivicPulse AI FastAPI backend.",
          category: "Road Damage",
          address: "Test location",
          latitude: null,
          longitude: null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Complaint creation failed.");
      }

      const checkResponse = await authenticatedFetch("/api/v1/issues");
      const checkData = await checkResponse.json();

      setResult(
        `SUCCESS!\n\nComplaint created successfully!\n\nComplaint ID: ${data.issue.id}\nTitle: ${data.issue.title}\nCategory: ${data.issue.category}\nStatus: ${data.issue.status}\nSeverity: ${data.issue.severity}\n\nTotal complaints now visible: ${checkData.total}`
      );
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Unknown error."
      );
    } finally {
      setLoading(false);
    }
  }

  // TEST INDIVIDUAL COMPLAINT
  async function testSingleComplaint() {
    setLoading(true);
    setResult("Retrieving individual complaint...");

    try {
      const complaintId =
        "6eae70c4-c35d-4328-93b1-1aba3eaca5d8";

      const response = await authenticatedFetch(
        `/api/v1/issues/${complaintId}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to retrieve complaint.");
      }

      setResult(
        `SUCCESS!\n\n${JSON.stringify(data, null, 2)}`
      );
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Unknown error."
      );
    } finally {
      setLoading(false);
    }
  }

  // TEST INVALID COMPLAINT
  async function testInvalidComplaint() {
    setLoading(true);
    setResult("Testing invalid complaint validation...");

    try {
      const response = await authenticatedFetch("/api/v1/issues", {
        method: "POST",
        body: JSON.stringify({
          title: "abc",
          description: "Short",
          category: "Road Damage",
          address: "Test location",
        }),
      });

      const data = await response.json();

      if (response.status === 422) {
        setResult(
          `SUCCESS!\n\nInvalid complaint correctly rejected!\n\nHTTP Status: 422 Unprocessable Entity\n\n${JSON.stringify(
            data,
            null,
            2
          )}`
        );
      } else {
        setResult(
          `WARNING: Expected HTTP 422 but received HTTP ${response.status}.\n\n${JSON.stringify(
            data,
            null,
            2
          )}`
        );
      }
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Unknown error."
      );
    } finally {
      setLoading(false);
    }
  }

  // TEST CURRENT USER ROLE
  async function testUserRole() {
    setLoading(true);
    setResult("Checking your account role...");

    try {
      const response = await authenticatedFetch("/api/v1/auth/me");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to check user role.");
      }

      setResult(
        `SUCCESS!\n\n${data.message}\n\nUser ID: ${data.profile.id}\nName: ${data.profile.full_name}\nRole: ${data.profile.role}\nDepartment ID: ${
          data.profile.department_id || "Not assigned"
        }`
      );
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Unknown error."
      );
    } finally {
      setLoading(false);
    }
  }

  // TEST ADMIN AUTHORIZATION
  async function testAdminAccess() {
    setLoading(true);
    setResult("Testing admin authorization...");

    try {
      const response = await authenticatedFetch("/api/v1/admin/test");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.message || "Admin authorization failed.");
      }

      setResult(
        `SUCCESS!\n\n${data.message}\n\nAdmin: ${data.admin}\nRole: ${data.role}`
      );
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Unknown error."
      );
    } finally {
      setLoading(false);
    }
  }

  // TEST DEPARTMENT AUTHORIZATION
  async function testDepartmentAccess() {
    setLoading(true);
    setResult("Testing department authorization...");

    try {
      const response = await authenticatedFetch(
        "/api/v1/department/test"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Department authorization failed."
        );
      }

      setResult(
        `SUCCESS!\n\n${data.message}\n\nEmployee: ${data.employee}\nRole: ${data.role}\nDepartment ID: ${data.department_id}`
      );
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Unknown error."
      );
    } finally {
      setLoading(false);
    }
  }

  // TEST ADMIN REMARK API
  async function testAdminRemark() {
    setLoading(true);
    setResult("Testing admin remark API...");

    try {
      const response = await authenticatedFetch(
        "/api/v1/admin/issues/remark",
        {
          method: "POST",
          body: JSON.stringify({
            issue_id: "4098df1b-7614-44c9-9a05-e12884cf0614",
            note: "Admin remark added through FastAPI testing.",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.message || "Admin remark failed.");
      }

      setResult(
        `SUCCESS!\n\n${data.message}\n\nAdmin: ${data.admin}\nComplaint ID: ${data.issue_id}`
      );
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Unknown error."
      );
    } finally {
      setLoading(false);
    }
  }

  // TEST DEPARTMENT STATUS UPDATE API
  async function testDepartmentStatusUpdate() {
    setLoading(true);
    setResult("Testing department status update...");

    try {
      const response = await authenticatedFetch(
        "/api/v1/department/issues/status",
        {
          method: "PATCH",
          body: JSON.stringify({
            issue_id: "59c23708-9e93-4e54-a8dd-4a54ab32d025",
            new_status: "resolved",
            note: "The pothole has been repaired and the complaint is resolved.",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Department status update failed."
        );
      }

      setResult(
        `SUCCESS!\n\n${data.message}\n\nEmployee: ${data.employee}\nNew Status: ${data.new_status}\nComplaint ID: ${data.issue_id}`
      );
    } catch (error) {
      setResult(
        error instanceof Error ? error.message : "Unknown error."
      );
    } finally {
      setLoading(false);
    }
  }

  // TEST AI CLASSIFICATION API
  async function testAIClassification() {
    setLoading(true);
    setResult("Sending complaint to CivicPulse AI Engine...");

    try {
      const response = await authenticatedFetch(
        "/api/v1/ai/classify",
        {
          method: "POST",
          body: JSON.stringify({
            title: "Road surface collapsed",
            description:
              "A large section of the road has collapsed, making it difficult for vehicles to travel safely.",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "AI classification failed."
        );
      }

      const recommendation = data.ai_recommendation;

      if (!recommendation) {
        throw new Error("AI recommendation was not returned.");
      }

      setResult(
        `SUCCESS!\n\n${data.message}\n\n` +
          `AI ENGINE RESULT\n` +
          `==============================\n` +
          `Predicted Category: ${recommendation.category}\n` +
          `Confidence: ${(recommendation.confidence * 100).toFixed(2)}%\n` +
          `Model: ${recommendation.model_name}\n\n` +
          `Explanation:\n${recommendation.explanation}\n\n` +
          `Authentication: Successful\n` +
          `Main Backend: Connected (8001)\n` +
          `AI Engine: Connected (8002)\n\n` +
          `NOTE: This is an AI recommendation only. ` +
          `The citizen's selected category has not been changed.`
      );
    } catch (error) {
      setResult(
        `AI CLASSIFICATION TEST FAILED!\n\n${
          error instanceof Error ? error.message : "Unknown error."
        }`
      );
    } finally {
      setLoading(false);
    }
  }

  // TEST AI DEPARTMENT RECOMMENDATION API
  async function testDepartmentRecommendation() {
    setLoading(true);
    setResult("Generating AI department recommendation...");

    try {
      const response = await authenticatedFetch(
        "/api/v1/admin/issues/recommend-department",
        {
          method: "POST",
          body: JSON.stringify({
            issue_id: "4296b1fc-0d4b-40e6-a91c-752485e02fef",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.message ||
            "Department recommendation failed."
        );
      }

      const recommendation = data.recommendation;

      if (!recommendation) {
        throw new Error("No department recommendation received.");
      }

      setResult(
        `SUCCESS!\n\n${data.message}\n\n` +
          `DEPARTMENT RECOMMENDATION\n` +
          `================================\n` +
          `Complaint ID: ${data.issue_id}\n` +
          `Category Used: ${data.category_used}\n\n` +
          `Recommended Department: ${
            recommendation.recommended_department.department_name
          }\n` +
          `Department ID: ${
            recommendation.recommended_department.department_id
          }\n\n` +
          `Severity: ${recommendation.severity.level}\n` +
          `Severity Score: ${recommendation.severity.score}\n` +
          `Priority: ${recommendation.severity.priority}\n\n` +
          `Manual Review Required: ${
            recommendation.manual_review_required
          }\n\n` +
          `Explanation:\n${recommendation.explanation}\n\n` +
          `Assignment Updated: ${data.assignment_updated}\n` +
          `Advisory: ${recommendation.advisory}`
      );
    } catch (error) {
      setResult(
        `DEPARTMENT RECOMMENDATION TEST FAILED!\n\n${
          error instanceof Error ? error.message : "Unknown error."
        }`
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-slate-900">
          FastAPI Backend Diagnostic
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Test authentication, complaint operations, validation, user roles,
          and AI services.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={testConnection}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Test API Connection
          </button>

          <button
            onClick={createTestComplaint}
            disabled={loading}
            className="rounded-lg bg-teal-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Create Test Complaint
          </button>

          <button
            onClick={testSingleComplaint}
            disabled={loading}
            className="rounded-lg bg-purple-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Test Individual Complaint
          </button>

          <button
            onClick={testInvalidComplaint}
            disabled={loading}
            className="rounded-lg bg-red-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Test Invalid Complaint
          </button>

          <button
            onClick={testUserRole}
            disabled={loading}
            className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Test User Role
          </button>

          <button
            onClick={testAdminAccess}
            disabled={loading}
            className="rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Test Admin Authorization
          </button>

          <button
            onClick={testDepartmentAccess}
            disabled={loading}
            className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Test Department Authorization
          </button>

          <button
            onClick={testAdminRemark}
            disabled={loading}
            className="rounded-lg bg-amber-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Test Admin Remark API
          </button>

          <button
            onClick={testDepartmentStatusUpdate}
            disabled={loading}
            className="rounded-lg bg-emerald-700 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Test Department Status Update
          </button>

          <button
            onClick={testAIClassification}
            disabled={loading}
            className="rounded-lg bg-violet-700 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Test AI Classification
          </button>

          <button
            onClick={testDepartmentRecommendation}
            disabled={loading}
            className="rounded-lg bg-fuchsia-700 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            Test AI Department Recommendation
          </button>
        </div>

        {loading && (
          <p className="mt-5 text-sm font-semibold text-blue-700">
            Please wait. Test running...
          </p>
        )}

        {result && (
          <pre className="mt-6 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-slate-100 p-5 text-sm text-slate-800">
            {result}
          </pre>
        )}
      </div>
    </main>
  );
}