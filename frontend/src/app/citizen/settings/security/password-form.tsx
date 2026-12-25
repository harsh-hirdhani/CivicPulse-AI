"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "../../../../lib/supabase/client";

export default function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("error");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage("Please complete all password fields.");
      setMessageType("error");
      return;
    }

    if (newPassword.length < 8) {
      setMessage("Your new password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (!/[A-Z]/.test(newPassword)) {
      setMessage("Include at least one uppercase letter.");
      setMessageType("error");
      return;
    }

    if (!/[a-z]/.test(newPassword)) {
      setMessage("Include at least one lowercase letter.");
      setMessageType("error");
      return;
    }

    if (!/[0-9]/.test(newPassword)) {
      setMessage("Include at least one number.");
      setMessageType("error");
      return;
    }

    if (!/[^A-Za-z0-9]/.test(newPassword)) {
      setMessage("Include at least one special character.");
      setMessageType("error");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("New password and confirmation password do not match.");
      setMessageType("error");
      return;
    }

    if (currentPassword === newPassword) {
      setMessage("Your new password must be different from the current password.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user?.email) {
        throw new Error("Your session has expired. Please log in again.");
      }

      // Verify the current password with Supabase.
      const { error: verificationError } =
        await supabase.auth.signInWithPassword({
          email: user.email,
          password: currentPassword,
        });

      if (verificationError) {
        throw new Error("Your current password is incorrect.");
      }

      // Update the authenticated user's password.
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        throw updateError;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage("Your password has been changed successfully!");
      setMessageType("success");
    } catch (error: unknown) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to change your password. Please try again."
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">
          Change Password
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Verify your current password before choosing a new one.
        </p>
      </div>

      {message && (
        <div
          className={
            "mb-6 rounded-xl border p-4 text-sm " +
            (messageType === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800")
          }
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Current Password
          </label>

          <input
            type={showPasswords ? "text" : "password"}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            autoComplete="current-password"
            required
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            placeholder="Enter your current password"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            New Password
          </label>

          <input
            type={showPasswords ? "text" : "password"}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
            required
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            placeholder="Enter your new password"
          />

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Minimum 8 characters, including uppercase, lowercase, a number,
            and a special character.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Confirm New Password
          </label>

          <input
            type={showPasswords ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            placeholder="Confirm your new password"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={showPasswords}
            onChange={(e) => setShowPasswords(e.target.checked)}
            className="h-4 w-4 rounded"
          />
          Show passwords
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-blue-700 px-6 py-3 font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {loading ? "Updating Password..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}