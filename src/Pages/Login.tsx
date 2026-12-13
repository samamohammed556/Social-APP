import { Button, Spinner, toast } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, User } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import FormInput from "../Components/FormInput";
import { useAuth } from "../Context/AuthContext";
import { loginSchema, type LoginFormValues } from "../Schemas/auth.schema";
import { SendLoginData } from "../Services/AuthService";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const onSubmit = async (userData: LoginFormValues) => {
    setApiError(null);
    try {
      const data = await SendLoginData(userData);
      console.log(data);
      const token = data.data?.token ?? data.token;
      if (!token) {
        setApiError("Unable to log in. Please try again.");
        return;
      }
      const rawUser = data.data?.user ?? data.user ?? null;
      const fallbackText = userData.identifier.split("@")[0];
      const resolvedUser = rawUser ?? {
        name: fallbackText,
        username: fallbackText,
        photo: "",
      };
      login(token, resolvedUser);
      toast.success("Logged in successfully");
      navigate("/", { replace: true });
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: unknown } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Unable to log in. Please check your credentials.";
      setApiError(message);
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-extrabold text-slate-900">
        Log in to Route Posts
      </h2>
      <p className="text-slate-500 mb-6 mt-1">
        Log in and continue your social journey.
      </p>

      {apiError ? (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {apiError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormInput
          icon={User}
          label="Email or username"
          type="text"
          placeholder="Email or username"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          error={errors.identifier?.message}
          {...register("identifier")}
        />

        <FormInput
          icon={KeyRound}
          label="Password"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <Button
          type="submit"
          fullWidth
          isDisabled={isSubmitting}
          className="h-auto w-full rounded-2xl bg-main py-4 text-base font-bold text-white hover:opacity-95 disabled:opacity-70"
        >
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Spinner size="sm" color="current" />
              Logging In...
            </span>
          ) : (
            "Log In"
          )}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm font-medium text-main">
        Forgot password?
      </p>
    </div>
  );
}
