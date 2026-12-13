import { zodResolver } from "@hookform/resolvers/zod";
import type { AxiosError } from "axios";
import { KeyRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useAuth } from "../Context/AuthContext";
import { ChangePassword } from "../Services/UsersService";

const changePasswordSchema = z
  .object({
    password: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[a-z]/, "Must contain at least one lowercase letter")
      .regex(/[0-9]/, "Must contain at least one number")
      .regex(/[^A-Za-z0-9]/, "Must contain at least one special character"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export default function Settings() {
  const { updateToken } = useAuth();
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onChange",
    defaultValues: {
      password: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setApiError("");
    setSuccessMessage("");
    try {
      const data = await ChangePassword({
        password: values.password,
        newPassword: values.newPassword,
      });
      const nextToken = data.token ?? data.data?.token;
      if (nextToken) {
        updateToken(nextToken);
      }
      setSuccessMessage(data.message || "Password updated successfully.");
      reset();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string; error?: string }>;
      setApiError(
        axiosErr.response?.data?.message ||
          axiosErr.response?.data?.error ||
          "Failed to update password. Please try again.",
      );
    }
  };

  return (
    <section className="mx-auto max-w-xl py-2">
      <div className="rounded-2xl bg-white p-6 shadow-md">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <KeyRound size={20} />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Change Password
            </h1>
            <p className="text-xs text-slate-500">
              Keep your account secure by using a strong password.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label
              htmlFor="current-password"
              className="mb-1.5 block text-xs font-bold text-slate-800"
            >
              Current password
            </label>
            <input
              id="current-password"
              type="password"
              placeholder="Enter current password"
              {...register("password")}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors duration-200 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            {errors.password ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="new-password"
              className="mb-1.5 block text-xs font-bold text-slate-800"
            >
              New password
            </label>
            <input
              id="new-password"
              type="password"
              placeholder="Enter new password"
              {...register("newPassword")}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors duration-200 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            <p className="mt-1.5 text-[11px] text-slate-500">
              At least 8 characters with uppercase, lowercase, number, and special
              character.
            </p>
            {errors.newPassword ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.newPassword.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="mb-1.5 block text-xs font-bold text-slate-800"
            >
              Confirm new password
            </label>
            <input
              id="confirm-password"
              type="password"
              placeholder="Re-enter new password"
              {...register("confirmPassword")}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors duration-200 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            {errors.confirmPassword ? (
              <p className="mt-1 text-xs text-red-600">
                {errors.confirmPassword.message}
              </p>
            ) : null}
          </div>

          {apiError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
              {apiError}
            </div>
          ) : null}

          {successMessage ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
              {successMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className={`h-11 w-full rounded-xl text-sm font-bold text-white transition-colors duration-200 ${
              !isValid || isSubmitting
                ? "cursor-not-allowed bg-blue-400"
                : "cursor-pointer bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isSubmitting ? "Updating password..." : "Update password"}
          </button>
        </form>
      </div>
    </section>
  );
}
