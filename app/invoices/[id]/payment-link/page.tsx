"use client";

import { useGeneratePaymentLink, useInvoice } from "@/lib/queries";
import {
  ArrowBack,
  CheckCircle,
  ContentCopy,
  Payment,
} from "@mui/icons-material";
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
  Paper,
  Typography,
} from "@mui/material";
import { format } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";

export default function PaymentLinkPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [paymentLink, setPaymentLink] = useState<string>("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [copied, setCopied] = useState(false);

  const resolvedParams = use(params);
  const {
    data: invoiceData,
    isLoading,
    error,
    refetch,
  } = useInvoice(resolvedParams.id);
  const generatePaymentLinkMutation = useGeneratePaymentLink();

  useEffect(() => {
    if (invoiceData?.data?.paymentLink) {
      setPaymentLink(invoiceData.data.paymentLink);
    }
  }, [invoiceData]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("authToken");
      if (!token) {
        router.push("/auth/login");
      } else {
        setIsAuthenticated(true);
      }
    }
  }, [router]);

  const generatePaymentLink = async () => {
    if (!invoiceData?.data) return;

    try {
      const response = await generatePaymentLinkMutation.mutateAsync({
        invoiceId: invoiceData.data.id,
        expiryDays: Math.ceil(
          (new Date(invoiceData?.data?.dueDate).getTime() -
            new Date().getTime()) /
            (1000 * 60 * 60 * 24)
        ),
      });
      refetch();
      setPaymentLink(response.data.paymentLink.url);
    } catch (error: unknown) {
      console.error("Failed to generate payment link:", error);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(paymentLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error: unknown) {
      console.error("Failed to copy:", error);
    }
  };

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

  if (error || !invoiceData?.data) {
    return (
      <Container maxWidth="md">
        <Box sx={{ py: 4 }}>
          <Alert severity="error">
            {error?.message || "Invoice not found"}
          </Alert>
        </Box>
      </Container>
    );
  }

  const invoice = invoiceData.data;

  return (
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
            Payment Link
          </Typography>
        </Box>

        <Paper elevation={3} sx={{ p: 4 }}>
          <Grid container spacing={3}>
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
                    <Typography variant="h6">
                      Invoice #{invoice.invoiceNumber}
                    </Typography>
                    <Chip
                      label={invoice.paymentStatus}
                      color={getStatusColor(invoice.paymentStatus) as "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning"}
                    />
                  </Box>
                  <Typography variant="body1" gutterBottom>
                    Customer: {invoice.customerName}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    Email: {invoice.customerEmail}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    Amount: ₹{parseFloat(invoice.amount).toFixed(2)}
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    Due Date:{" "}
                    {format(new Date(invoice.dueDate), "MMM dd, yyyy")}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ textAlign: "center" }}>
                {!paymentLink ? (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Generate Payment Link
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 3 }}
                    >
                      Create a secure payment link for your customer to pay this
                      invoice
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<Payment />}
                      onClick={generatePaymentLink}
                      disabled={
                        generatePaymentLinkMutation.isPending ||
                        invoice.paymentStatus === "paid"
                      }
                      size="large"
                    >
                      {generatePaymentLinkMutation.isPending ? (
                        <CircularProgress size={24} />
                      ) : (
                        "Generate Payment Link"
                      )}
                    </Button>
                    {invoice.paymentStatus === "paid" && (
                      <Alert severity="info" sx={{ mt: 2 }}>
                        This invoice has already been paid.
                      </Alert>
                    )}
                  </Box>
                ) : (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Payment Link{" "}
                      {invoice.paymentLink ? "Available" : "Generated"}
                    </Typography>

                    {invoice.linkExpiresAt && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 2 }}
                      >
                        Expires:{" "}
                        {format(
                          new Date(invoice.linkExpiresAt),
                          "MMM dd, yyyy 'at' h:mm a"
                        )}
                      </Typography>
                    )}

                    <Paper
                      elevation={1}
                      sx={{
                        p: 2,
                        mb: 2,
                        backgroundColor: "grey.50",
                        border: "1px solid",
                        borderColor: "grey.300",
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          wordBreak: "break-all",
                          fontFamily: "monospace",
                        }}
                      >
                        {paymentLink}
                      </Typography>
                    </Paper>

                    <Box
                      sx={{
                        display: "flex",
                        gap: 2,
                        justifyContent: "center",
                        flexWrap: "wrap",
                      }}
                    >
                      <Button
                        variant="outlined"
                        startIcon={copied ? <CheckCircle /> : <ContentCopy />}
                        onClick={copyToClipboard}
                      >
                        {copied ? "Copied!" : "Copy Link"}
                      </Button>
                      <Button
                        variant="contained"
                        onClick={() => window.open(paymentLink, "_blank")}
                      >
                        Test Payment Link
                      </Button>
                      {!invoice.paymentLink && (
                        <Button
                          variant="outlined"
                          color="secondary"
                          onClick={() => setPaymentLink("")}
                        >
                          Generate New Link
                        </Button>
                      )}
                    </Box>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Box>
    </Container>
  );
}
