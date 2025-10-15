"use client";

import { useDashboard } from "@/lib/queries";
import { Payment, People, Receipt, TrendingUp } from "@mui/icons-material";
import { Box, Card, CardContent, Grid, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Home() {
  const router = useRouter();
  const { data: dashboardData } = useDashboard();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [profile, setProfile] = useState<{
    username?: string;
    email?: string;
    id?: string;
  }>({});

  useEffect(() => {
    setMounted(true);

    const token = localStorage.getItem("authToken");
    const userProfile = localStorage.getItem("user");
    if (!token) {
      router.push("/auth/login");
    } else {
      setIsAuthenticated(true);
      if (userProfile) {
        setProfile(JSON.parse(userProfile));
      }
    }
  }, [router]);

  if (!mounted) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  if (!profile) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
      >
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  if (!isAuthenticated || !profile) {
    return null;
  }

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h4" component="h1" gutterBottom>
          Welcome back, {profile?.username}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your invoices and payments efficiently
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Receipt color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Total Invoices</Typography>
              </Box>
              <Typography variant="h4" color="primary">
                {dashboardData?.data?.stats?.totalInvoices || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {dashboardData?.data?.stats?.monthlyGrowth
                  ? `+${dashboardData.data.stats.monthlyGrowth}% from last month`
                  : "No growth data"}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <Payment color="success" sx={{ mr: 1 }} />
                <Typography variant="h6">Paid Invoices</Typography>
              </Box>
              <Typography variant="h4" color="success.main">
                {dashboardData?.data?.stats?.paidInvoices || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {dashboardData?.data?.stats?.paymentRate
                  ? `${dashboardData.data.stats.paymentRate}% payment rate`
                  : "0% payment rate"}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <TrendingUp color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6">Pending</Typography>
              </Box>
              <Typography variant="h4" color="warning.main">
                {dashboardData?.data?.stats?.pendingInvoices || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ₹
                {dashboardData?.data?.stats?.pendingAmount?.toLocaleString() ||
                  "0"}{" "}
                pending
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <People color="info" sx={{ mr: 1 }} />
                <Typography variant="h6">Customers</Typography>
              </Box>
              <Typography variant="h4" color="info.main">
                {dashboardData?.data?.stats?.totalCustomers || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active customers
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
