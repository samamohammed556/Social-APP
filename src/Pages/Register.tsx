import { Button, Spinner, toast } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AtSign, Calendar, KeyRound, User, Users } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import FormInput from "../Components/FormInput";
import FormSelect, { type SelectOption } from "../Components/FormSelect";
import { registerSchema, type RegisterFormValues } from "../Schemas/auth.schema";
import { SendRegisterData } from "../Services/AuthService";

const GENDER_OPTIONS: SelectOption[] = [
  { value: "", label: "Select gender", disabled: true },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
];

export default function Register() {
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);

  const [maxBirthDate] = useState(() => {
    const today = new Date();
    const maxDate = new Date(
      today.getFullYear() - 18,
      today.getMonth(),
      today.getDate(),
    );
    return `${maxDate.getFullYear()}-${String(maxDate.getMonth() + 1).padStart(
      2,
      "0",
    )}-${String(maxDate.getDate()).padStart(2, "0")}`;
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      username: "",
      email: "",
      dateOfBirth: "",
      password: "",
      rePassword: "",
    },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setApiError(null);
    const payload = { ...data };
    if (payload.username === "") {
      delete payload.username;
    }
    try {
      await SendRegisterData(payload);
      toast.success("Account created successfully. Please log in.");
      navigate("/login", { replace: true });
    } catch (err: unknown) {
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof (err as { response?: { data?: { message?: unknown } } }).response
          ?.data?.message === "string"
          ? (err as { response: { data: { message: string } } }).response.data
              .message
          : "Unable to create your account. Please try again.";
      setApiError(message);
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-extrabold text-slate-900">
        Create a new account
      </h2>
      <p className="text-slate-500 mb-6 mt-1">It is quick and easy.</p>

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
          label="Full name"
          type="text"
          placeholder="Full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />

        <FormInput
          icon={AtSign}
          label="Username (optional)"
          type="text"
          placeholder="Username (optional)"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          error={errors.username?.message}
          {...register("username")}
        />

        <FormInput
          icon={AtSign}
          label="Email address"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          error={errors.email?.message}
          {...register("email")}
        />

        <FormSelect
          icon={Users}
          label="Gender"
          defaultValue=""
          options={GENDER_OPTIONS}
          error={errors.gender?.message}
          {...register("gender")}
        />

        <FormInput
          icon={Calendar}
          label="Date of birth"
          type="date"
          max={maxBirthDate}
          autoComplete="bday"
          error={errors.dateOfBirth?.message}
          {...register("dateOfBirth")}
        />

        <FormInput
          icon={KeyRound}
          label="Password"
          type="password"
          placeholder="Password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <FormInput
          icon={KeyRound}
          label="Confirm password"
          type="password"
          placeholder="Confirm password"
          autoComplete="new-password"
          error={errors.rePassword?.message}
          {...register("rePassword")}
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
              Creating Account...
            </span>
          ) : (
            "Create New Account"
          )}
        </Button>
      </form>
    </div>
  );
}
