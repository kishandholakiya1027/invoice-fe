"use client";
import { useInvoice } from "@/lib/queries";
import { ArrowBack, Payment } from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  IconButton,
  Typography,
} from "@mui/material";
import { format } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, use } from "react";

interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerAddress?: string;
  invoiceDate: string;
  dueDate: string;
  amount: string;
  paymentStatus: string;
  description?: string;
  paymentLink?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paidAt?: string;
  linkExpiresAt?: string;
  createdBy?: {
    id: string;
    username: string;
    email: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface InvoiceViewPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function InvoiceViewPage({ params }: InvoiceViewPageProps) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mounted, setMounted] = useState(false);

  const resolvedParams = use(params);
  const { data: invoiceData, isLoading, error } = useInvoice(resolvedParams.id);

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "success";
      case "pending":
        return "warning";
      case "expired":
        return "error";
      case "cancelled":
        return "default";
      default:
        return "default";
    }
  };

  if (!mounted) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (error) {
    return (
      <Container maxWidth="lg">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error.message}
        </Alert>
      </Container>
    );
  }

  const invoice: Invoice = invoiceData?.data;

  if (!invoice) {
    return (
      <Container maxWidth="lg">
        <Alert severity="warning" sx={{ mt: 2 }}>
          Invoice not found
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 3 }}>
        <Box
          sx={{
            mb: 3,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <IconButton component={Link} href="/invoices">
              <ArrowBack />
            </IconButton>
            <Box>
              <Typography variant="h4" component="h1">
                Invoice #{invoice.invoiceNumber}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Created on {format(new Date(invoice.createdAt), "MMM dd, yyyy")}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<Payment />}
              component={Link}
              href={`/invoices/${resolvedParams.id}/payment-link`}
            >
              Payment Link
            </Button>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Bill To
                </Typography>
                <Typography variant="h6" fontWeight="medium">
                  {invoice.customerName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {invoice.customerEmail}
                </Typography>
                {invoice.customerPhone && (
                  <Typography variant="body2" color="text.secondary">
                    {invoice.customerPhone}
                  </Typography>
                )}
                {invoice.customerAddress && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    {invoice.customerAddress}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Invoice Details
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Invoice Date:
                  </Typography>
                  <Typography variant="body2">
                    {format(new Date(invoice.invoiceDate), "MMM dd, yyyy")}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Due Date:
                  </Typography>
                  <Typography variant="body2">
                    {format(new Date(invoice.dueDate), "MMM dd, yyyy")}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 1,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Status:
                  </Typography>
                  <Chip
                    label={invoice.paymentStatus}
                    color={getStatusColor(invoice.paymentStatus) as "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning"}
                    size="small"
                  />
                </Box>
                {invoice.paidAt && (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Paid At:
                    </Typography>
                    <Typography variant="body2">
                      {format(new Date(invoice.paidAt), "MMM dd, yyyy")}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Typography variant="h6">Amount Due</Typography>
                  <Typography variant="h4" color="primary" fontWeight="bold">
                    ₹{parseFloat(invoice.amount).toFixed(2)}
                  </Typography>
                </Box>
                {invoice.description && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="body2" color="text.secondary">
                      {invoice.description}
                    </Typography>
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>

          {invoice.paymentLink && (
            <Grid item xs={12}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Payment Information
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      Payment Link:
                    </Typography>
                    <Typography variant="body2" sx={{ wordBreak: "break-all" }}>
                      {invoice.paymentLink}
                    </Typography>
                  </Box>
                  {invoice.linkExpiresAt && (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 1,
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Link Expires:
                      </Typography>
                      <Typography variant="body2">
                        {format(
                          new Date(invoice.linkExpiresAt),
                          "MMM dd, yyyy"
                        )}
                      </Typography>
                    </Box>
                  )}
                  {invoice.razorpayOrderId && (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 1,
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Razorpay Order ID:
                      </Typography>
                      <Typography variant="body2">
                        {invoice.razorpayOrderId}
                      </Typography>
                    </Box>
                  )}
                  {invoice.razorpayPaymentId && (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 1,
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        Razorpay Payment ID:
                      </Typography>
                      <Typography variant="body2">
                        {invoice.razorpayPaymentId}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      </Box>
    </Container>
  );
}
