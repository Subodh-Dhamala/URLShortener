"use client";

import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {registerSchema,type RegisterForm,} from "@/schemas/auth";
import { useAuth } from "@/context/AuthContext";
import { register as registerApi } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const { login } = useAuth();
  const router = useRouter();

  const onSubmit = async (data: RegisterForm) => {
    try {
      const {
        token,
        email: userEmail,
        username: userName,
      } = await registerApi(
        data.email,
        data.username,
        data.password
      );

      login(token, userEmail, userName);
      toast.success("Registered Successfully!");
      router.push("/");
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Something went wrong!");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-white p-8 shadow-2xl">
        <h1 className="text-center text-2xl font-bold text-gray-700">
          Register
        </h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col space-y-6"
        >
          <div>
            <input
              type="text"
              placeholder="Enter your username"
              {...register("username")}
              className="w-full rounded-lg border border-gray-300 p-4 focus:outline-blue-600"
            />
            {errors.username && (
              <p className="mt-1 text-sm text-red-500">
                {errors.username.message}
              </p>
            )}
          </div>

                    <div>
            <input
              type="email"
              placeholder="Enter your email"
              {...register("email")}
              className="w-full rounded-lg border border-gray-300 p-4 focus:outline-blue-600"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-500">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <input
              type="password"
              placeholder="***********"
              {...register("password")}
              className="w-full rounded-lg border border-gray-300 p-4 focus:outline-blue-600"
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-500">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded-lg bg-blue-600 p-4 text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Creating account..." : "Sign Up"}
          </button>

          <p className="text-center">
            Have an account?{" "}
            <Link href="/login" className="hover:underline">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}