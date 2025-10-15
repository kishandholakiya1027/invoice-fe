"use client";

import { useCreateInvoice } from "@/lib/queries";
import { yupResolver } from "@hookform/resolvers/yup";
import { ArrowBack } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Grid,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";

const schema = yup.object({
  customerName: yup
    .string()
    .trim()
    .min(2, "Customer name must be at least 2 characters")
    .max(100, "Customer name must be less than 100 characters")
    .required("Customer name is required"),
  customerEmail: yup
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(100, "Email must be less than 100 characters")
    .required("Customer email is required"),
  customerPhone: yup
    .string()
    .trim()
    .matches(/^[\+]?[1-9][\d]{0,15}$/, "Please enter a valid phone number")
    .length(10, "Phone number must be 10 digits")
    .nullable(),
  customerAddress: yup
    .string()
    .trim()
    .max(500, "Address must be less than 500 characters")
    .nullable(),
  invoiceDate: yup
    .mixed<Dayjs>()
    .required("Invoice date is required")
    .test("not-future", "Invoice date cannot be in the future", (value) => {
      return value ? value.isBefore(dayjs().add(1, "day")) : false;
    }),
  dueDate: yup
    .mixed<Dayjs>()
    .required("Due date is required")
    .test(
      "after-invoice",
      "Due date must be after invoice date",
      (value, context) => {
        const invoiceDate = context.parent.invoiceDate;
        return value && invoiceDate ? value.isAfter(invoiceDate) : false;
      }
    ),
  amount: yup
    .string()
    .matches(/^\d+(\.\d{1,2})?$/, "Amount must be a valid number")
    .max(999999.99, "Amount must be less than ₹10,00,000")
    .required("Amount is required"),
  description: yup
    .string()
    .trim()
    .max(1000, "Description must be less than 1000 characters")
    .nullable(),
});

export default function CreateInvoicePage() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const createInvoiceMutation = useCreateInvoice();

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    watch,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      customerAddress: "",
      invoiceDate: undefined,
      dueDate: undefined,
      amount: "0",
      description: "",
    },
  });

  const watchedInvoiceDate = watch("invoiceDate");

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("authToken");
      if (!token) {
        router.push("/auth/login");
      } else {
        setIsAuthenticated(true);
      }
    }
  }, [router]);

  const onSubmit = async (data: any) => {
    setError("");
    setSuccess("");

    try {
      const formattedData = {
        ...data,
        invoiceDate: data.invoiceDate.toISOString(),
        dueDate: data.dueDate.toISOString(),
        amount: parseFloat(data.amount),
      };

      await createInvoiceMutation.mutateAsync(formattedData);
      setSuccess("Invoice created successfully! Redirecting...");
      setTimeout(() => {
        router.push("/invoices");
      }, 2000);
    } catch (error: any) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create invoice. Please try again.";
      setError(errorMessage);
    }
  };

  if (!mounted) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Container maxWidth="md">
        <Box sx={{ py: 4 }}>
          <Box sx={{ mb: 3, display: "flex", alignItems: "center" }}>
            <Button
              component={Link}
              href="/invoices"
              startIcon={<ArrowBack />}
              sx={{ mr: 2 }}
            >
              Back to Invoices
            </Button>
            <Typography variant="h4" component="h1">
              Create New Invoice
            </Typography>
          </Box>

          <Paper elevation={3} sx={{ p: 4 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {success}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit(onSubmit)}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Customer Information
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Customer Name"
                    {...register("customerName")}
                    error={!!errors.customerName}
                    helperText={errors.customerName?.message}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Customer Email"
                    type="email"
                    {...register("customerEmail")}
                    error={!!errors.customerEmail}
                    helperText={errors.customerEmail?.message}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Customer Phone"
                    {...register("customerPhone")}
                    error={!!errors.customerPhone}
                    helperText={errors.customerPhone?.message}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Customer Address"
                    {...register("customerAddress")}
                    error={!!errors.customerAddress}
                    helperText={errors.customerAddress?.message}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    Invoice Details
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Controller
                    name="invoiceDate"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        label="Invoice Date"
                        value={field.value}
                        onChange={(date) => field.onChange(date)}
                        maxDate={dayjs()}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            error: !!errors.invoiceDate,
                            helperText: errors.invoiceDate?.message,
                          },
                        }}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Controller
                    name="dueDate"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        label="Due Date"
                        value={field.value}
                        onChange={(date) => field.onChange(date)}
                        minDate={watchedInvoiceDate}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            error: !!errors.dueDate,
                            helperText: errors.dueDate?.message,
                          },
                        }}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Controller
                    name="amount"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        fullWidth
                        label="Amount (₹)"
                        type="text"
                        value={field.value}
                        onChange={field.onChange}
                        error={!!errors.amount}
                        helperText={errors.amount?.message}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Controller
                    name="description"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        fullWidth
                        label="Description"
                        multiline
                        rows={3}
                        value={field.value}
                        onChange={field.onChange}
                        error={!!errors.description}
                        helperText={errors.description?.message}
                        placeholder="Enter invoice description or notes..."
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: "flex", gap: 2, mt: 3 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      disabled={createInvoiceMutation.isPending}
                      sx={{ px: 4 }}
                    >
                      {createInvoiceMutation.isPending ? (
                        <CircularProgress size={24} />
                      ) : (
                        "Create Invoice"
                      )}
                    </Button>
                    <Button
                      variant="outlined"
                      component={Link}
                      href="/invoices"
                      sx={{ px: 4 }}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Box>
      </Container>
    </LocalizationProvider>
  );
}
