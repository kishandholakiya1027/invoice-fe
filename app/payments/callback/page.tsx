"use client";
import { useEffect, useState, useRef } from "react";
import axios from "axios";

interface PaymentCallbackData {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature: string;
  razorpay_payment_link_id?: string;
  razorpay_payment_link_reference_id?: string;
  razorpay_payment_link_status?: string;
}

export default function PaymentCallbackPage() {
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState("Processing payment...");
  const [isMounted, setIsMounted] = useState(false);
  const hasProcessed = useRef(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted || hasProcessed.current) {
      return;
    }

    const processPayment = async () => {
      hasProcessed.current = true;
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const paymentData: PaymentCallbackData = {
          razorpay_payment_id: urlParams.get("razorpay_payment_id") || "",
          razorpay_order_id: urlParams.get("razorpay_order_id") || undefined,
          razorpay_signature: urlParams.get("razorpay_signature") || "",
          razorpay_payment_link_id:
            urlParams.get("razorpay_payment_link_id") || undefined,
          razorpay_payment_link_reference_id:
            urlParams.get("razorpay_payment_link_reference_id") || undefined,
          razorpay_payment_link_status:
            urlParams.get("razorpay_payment_link_status") || undefined,
        };

        if (
          !paymentData.razorpay_payment_id ||
          !paymentData.razorpay_signature
        ) {
          throw new Error("Missing required payment parameters");
        }

        setMessage("Verifying payment...");

        const API_BASE_URL =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
        const apiClient = axios.create({
          baseURL: API_BASE_URL,
          headers: {
            "Content-Type": "application/json",
          },
        });

        await apiClient.post("/payments/callback", paymentData);

        setStatus("success");
        setMessage("Payment processed successfully!");
      } catch (error) {
        setStatus("error");
        setMessage(
          error instanceof Error ? error.message : "Payment processing failed"
        );
      }
    };

    processPayment();
  }, [isMounted]);

  if (!isMounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <div className="mb-6">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Loading...</h1>
          <p className="text-gray-600 mb-6">
            Initializing payment processing...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
        <div className="mb-6">
          {status === "loading" && (
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          )}
          {status === "success" && (
            <div className="text-green-600 text-6xl mb-4">✓</div>
          )}
          {status === "error" && (
            <div className="text-red-600 text-6xl mb-4">✗</div>
          )}
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          {status === "loading" && "Processing Payment"}
          {status === "success" && "Payment Successful"}
          {status === "error" && "Payment Failed"}
        </h1>

        <p className="text-gray-600 mb-6">{message}</p>

        {status === "loading" && (
          <div className="text-sm text-gray-500">
            Please wait while we process your payment...
          </div>
        )}

        {status === "error" && (
          <div className="text-sm text-red-600">
            You will be redirected to the invoices page...
          </div>
        )}
      </div>
    </div>
  );
}
