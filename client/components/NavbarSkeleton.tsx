"use client";

export default function NavbarSkeleton() {
  return (
    <div className="flex animate-pulse items-center gap-3">
      <div className="h-9 w-9 rounded-full bg-gray-200" />
      <div className="hidden h-5 w-24 rounded-md bg-gray-200 sm:block" />
    </div>
  );
}