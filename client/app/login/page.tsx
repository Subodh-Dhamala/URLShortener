"use client";

import toast from "react-hot-toast";
import {useForm} from "react-hook-form";
import { useAuth } from "@/context/AuthContext";
import { login as loginApi } from "@/lib/api";
import { useRouter } from "next/navigation";
import { loginSchema,type LoginForm} from "@/schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
  
export default function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: {isSubmitting,errors},
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const { login } = useAuth();
  const router = useRouter();

  const onSubmit = async (data: LoginForm) =>{

    try {
      const { token ,refreshToken,username} = await loginApi(data.email, data.password);
      login(token,refreshToken,username);
      toast.success('Logged in Successfully!')
      router.push("/");
    } catch (err: any) {
       toast.error(err.response?.data?.error || "Something went wrong!");
    }
  };
  
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-white p-8 shadow-2xl">
        <h1 className="text-center text-2xl font-bold text-gray-800">
          Welcome Back!
        </h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
           className="flex flex-col gap-4"
           >

          <input 
            type="email" 
            placeholder="Enter your email"
            {...register("email")}
            className="w-full rounded-lg border border-gray-300 p-3 focus:ring-blue-500"
          />

          {errors.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}

          <input
            type="password"
            placeholder="***********"
           {...register("password")}
            className="w-full rounded-lg border border-gray-300 p-3 focus:ring-blue-500"
          />
     

          {errors.password && (
            <p className="text-sm text-red-500">{errors.password.message}</p>
          )}

       <button
       type="submit"
       disabled = {isSubmitting}
       className="w-full cursor-pointer rounded-lg bg-blue-500 p-4 text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
       >
        {isSubmitting ? "Logging in ..." : "Login"}
       </button>

       </form>

        <p className="text-center text-sm text-gray-500">
          No Account?{" "}
          <Link href="/register" className="text-blue-600 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}