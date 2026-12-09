"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { apiRequest } from "@/network";
import { saveUserEmail } from "@/lib/auth";
import { BaseResponse } from "@/lib/resp-types";
import { loginSchema, LoginForm } from "@/app/schema/login-schema";

type LoginResponse = BaseResponse<{
  message?: string;
  user?: {
    id: number;
    email: string;
  };
}>;

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: LoginForm) {
    try {
      setLoading(true);
      await apiRequest(
        "post",
        "api/Auth/login",
        {
          email: data.email.trim(),
          password: data.password,
        },
        (resp: unknown) => {
          setLoading(false);
          const response = resp as LoginResponse;
          if (response?.status_code === 200) {
            saveUserEmail(response.data?.user?.email ?? data.email.trim());
            toast.success("Success!", {
              description: response.data?.message ?? "Login successful",
              action: {
                label: "Close",
                onClick: () => toast.dismiss(),
              },
            });
            router.push("/bookings");
          } else {
            toast.error("Login Failed", {
              description:
                response?.data?.message ??
                response?.message ??
                "Invalid email or password",
              action: {
                label: "Close",
                onClick: () => toast.dismiss(),
              },
            });
          }
        }
      );
    } catch (err) {
      setLoading(false);
      console.error(err);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md rounded-2xl border bg-white dark:bg-gray-900 p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold">Meeting Room Manager</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Sign in to your account
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              placeholder="admin@assesment.lk"
              className={`h-10 ${
                errors.email ? "border-red-500 focus:ring-red-500" : ""
              }`}
              {...register("email")}
            />
            {errors.email && <FieldError>{errors.email.message}</FieldError>}
          </Field>

          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              className={`h-10 ${
                errors.password ? "border-red-500 focus:ring-red-500" : ""
              }`}
              {...register("password")}
            />
            {errors.password && (
              <FieldError>{errors.password.message}</FieldError>
            )}
          </Field>

          <Button
            type="submit"
            disabled={loading}
            className="h-10 w-full mt-2 flex items-center justify-center gap-2"
          >
            {loading && <Loader2Icon className="h-4 w-4 animate-spin" />}
            Sign In
          </Button>
        </form>
      </div>
    </div>
  );
}
