"use client";
import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="top-center"
      toastOptions={{
        style: {
          background: "#FAF8F2",
          border: "1px solid #E9E7E1",
          color: "#171717",
          borderRadius: "8px",
        },
      }}
    />
  );
}
