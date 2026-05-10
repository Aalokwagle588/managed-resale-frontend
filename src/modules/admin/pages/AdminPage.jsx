import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { resolveStorageUrl } from "../../shared/config/api";
import {
  completeDeal,
  confirmIntakeHandoverOtp,
  getAllIntakes,
  getAllOrders,
  markIntakeReceived,
  releaseIntakeSellerFunds,
  sendOffer,
  verifyIntake,
} from "../services/adminApi";

const LOCAL_WORKSPACE_KEY = "managed-resale-admin-workspace-v1";

function formatCurrency(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString()}`;
}

function formatLabel(value, fallback = "Not available") {
  if (!value) {
    return fallback;
  }

  return value
    .toString()
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getImageUrl(imagePath) {
  if (!imagePath) {
    return "https://placehold.co/640x480/f8fafc/0f172a?text=ManagedResale";
  }

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  return resolveStorageUrl(imagePath);
}

function formatDateTime(value, fallback = "Not captured") {
  const parsedDate = value ? new Date(value) : null;

  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    return fallback;
  }

  return parsedDate.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function parseDateValue(value) {
  const parsedDate = value ? new Date(value) : null;
  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    return null;
  }
  return parsedDate;
}

function loadWorkspaceState(storageKey) {
  if (typeof window === "undefined") {
    return {
      assignments: {},
      adminNotes: {},
      valuationNotes: {},
    };
  }

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return {
        assignments: {},
        adminNotes: {},
        valuationNotes: {},
      };
    }

    const parsed = JSON.parse(raw);
    return {
      assignments: parsed.assignments || {},
      adminNotes: parsed.adminNotes || {},
      valuationNotes: parsed.valuationNotes || {},
    };
  } catch (error) {
    console.error("Failed to load admin workspace state", error);
    return {
      assignments: {},
      adminNotes: {},
      valuationNotes: {},
    };
  }
}

function getAssignedAdmin(item, assignments) {
  return assignments[item.id] || item.assigned_admin || "Unassigned";
}

function getStatusAppearance(status) {
  const map = {
    submitted: {
      label: "Submitted",
      background: "rgba(249, 115, 22, 0.12)",
      borderColor: "rgba(249, 115, 22, 0.18)",
      color: "#C2410C",
    },
    offer_sent: {
      label: "Awaiting Response",
      background: "rgba(99, 91, 255, 0.12)",
      borderColor: "rgba(99, 91, 255, 0.18)",
      color: "#4F46E5",
    },
    seller_accepted: {
      label: "Accepted",
      background: "rgba(20, 184, 166, 0.12)",
      borderColor: "rgba(20, 184, 166, 0.18)",
      color: "#0F766E",
    },
    seller_rejected: {
      label: "Rejected",
      background: "rgba(248, 113, 113, 0.12)",
      borderColor: "rgba(248, 113, 113, 0.18)",
      color: "#B91C1C",
    },
    deal_completed: {
      label: "Deal Completed",
      background: "rgba(14, 165, 233, 0.12)",
      borderColor: "rgba(14, 165, 233, 0.18)",
      color: "#0369A1",
    },
    product_received: {
      label: "Product Received",
      background: "rgba(59, 130, 246, 0.12)",
      borderColor: "rgba(59, 130, 246, 0.18)",
      color: "#2563EB",
    },
    product_verified: {
      label: "OTP Verification",
      background: "rgba(59, 130, 246, 0.12)",
      borderColor: "rgba(59, 130, 246, 0.18)",
      color: "#2563EB",
    },
    handover_confirmed: {
      label: "OTP Verified",
      background: "rgba(99, 91, 255, 0.12)",
      borderColor: "rgba(99, 91, 255, 0.18)",
      color: "#4F46E5",
    },
    seller_wallet_credited: {
      label: "Wallet Credited",
      background: "rgba(20, 184, 166, 0.12)",
      borderColor: "rgba(20, 184, 166, 0.18)",
      color: "#0F766E",
    },
    product_rejected: {
      label: "Verification Failed",
      background: "rgba(248, 113, 113, 0.12)",
      borderColor: "rgba(248, 113, 113, 0.18)",
      color: "#B91C1C",
    },
  };

  return (
    map[status] || {
      label: formatLabel(status, "Unknown"),
      background: "rgba(148, 163, 184, 0.14)",
      borderColor: "rgba(148, 163, 184, 0.18)",
      color: "#475569",
    }
  );
}

function getFundReleaseAppearance(status) {
  const map = {
    release_pending: {
      label: "Release Pending",
      background: "rgba(249, 115, 22, 0.12)",
      borderColor: "rgba(249, 115, 22, 0.18)",
      color: "#C2410C",
    },
    wallet_credited: {
      label: "Wallet Credited",
      background: "rgba(20, 184, 166, 0.12)",
      borderColor: "rgba(20, 184, 166, 0.18)",
      color: "#0F766E",
    },
    in_progress: {
      label: "In Progress",
      background: "rgba(59, 130, 246, 0.12)",
      borderColor: "rgba(59, 130, 246, 0.18)",
      color: "#2563EB",
    },
    not_applicable: {
      label: "Not Applicable",
      background: "rgba(148, 163, 184, 0.14)",
      borderColor: "rgba(148, 163, 184, 0.18)",
      color: "#64748B",
    },
  };

  return map[status] || map.in_progress;
}

function getStatusSortPriority(status) {
  const map = {
    submitted: 1,
    offer_sent: 2,
    seller_accepted: 3,
    deal_completed: 4,
    product_received: 5,
    product_verified: 6,
    handover_confirmed: 7,
    seller_wallet_credited: 8,
    seller_rejected: 9,
    product_rejected: 10,
  };

  return map[status] ?? 99;
}

function buildActivityTimeline(item, assignee, adminNote, valuationNote) {
  if (!item) {
    return [];
  }

  const events = [
    {
      title: "Intake submitted",
      body: `Case #${item.id} was created for ${item.product_name}.`,
      meta: formatDateTime(item.submitted_at, "Timestamp not available"),
      tone: "neutral",
    },
  ];

  if (item.offer_price) {
    events.push({
      title: "Offer prepared",
      body: `Latest offer is ${formatCurrency(item.offer_price)} with valuation note "${item.pricing_note || "Offer sent by valuation team"}".`,
      meta: "Offer stage active",
      tone: "indigo",
    });
  }

  if (item.status === "seller_accepted" || getStatusSortPriority(item.status) > getStatusSortPriority("seller_accepted")) {
    events.push({
      title: "Seller accepted the offer",
      body: "The case is cleared for deal completion or physical handover workflow.",
      meta: "Acceptance confirmed",
      tone: "green",
    });
  }

  if (item.status === "seller_rejected") {
    events.push({
      title: "Seller rejected the offer",
      body: "The case is closed from the seller side unless a new submission is created.",
      meta: "Workflow stopped",
      tone: "red",
    });
  }

  if (item.status === "product_received" || getStatusSortPriority(item.status) > getStatusSortPriority("product_received")) {
    events.push({
      title: "Product received",
      body: "The physical item has entered the verification workflow.",
      meta: "Operations handover",
      tone: "blue",
    });
  }

  if (item.status === "product_verified" || getStatusSortPriority(item.status) > getStatusSortPriority("product_verified")) {
    events.push({
      title: "Verification completed",
      body: "Product verification has been marked as passed and OTP confirmation is required next.",
      meta: "Verification milestone",
      tone: "blue",
    });
  }

  if (item.status === "handover_confirmed" || getStatusSortPriority(item.status) > getStatusSortPriority("handover_confirmed")) {
    events.push({
      title: "OTP verified",
      body: "The seller handover has been confirmed and fund release can proceed.",
      meta: "Handover milestone",
      tone: "indigo",
    });
  }

  if (item.status === "seller_wallet_credited") {
    events.push({
      title: "Seller wallet credited",
      body: "Funds have been released to the seller wallet and the case is financially complete.",
      meta: "Payout finalized",
      tone: "green",
    });
  }

  if (assignee && assignee !== "Unassigned") {
    events.push({
      title: "Case assigned",
      body: `Queue ownership is currently set to ${assignee}.`,
      meta: "Team assignment",
      tone: "neutral",
    });
  }

  if (valuationNote?.trim()) {
    events.push({
      title: "Valuation note added",
      body: valuationNote.trim(),
      meta: "Saved in local admin workspace",
      tone: "indigo",
    });
  }

  if (adminNote?.trim()) {
    events.push({
      title: "Admin note recorded",
      body: adminNote.trim(),
      meta: "Saved in local admin workspace",
      tone: "neutral",
    });
  }

  return events;
}

function AdminPage() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const storageKey = `${LOCAL_WORKSPACE_KEY}:${user?.email || "admin"}`;
  const initialWorkspace = loadWorkspaceState(storageKey);
  const [intakes, setIntakes] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [assignedFilter, setAssignedFilter] = useState("all");
  const [payoutFilter, setPayoutFilter] = useState("all");
  const [sortBy, setSortBy] = useState("latest");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedIntakeId, setSelectedIntakeId] = useState(null);
  const [assignments, setAssignments] = useState(initialWorkspace.assignments);
  const [adminNotes, setAdminNotes] = useState(initialWorkspace.adminNotes);
  const [valuationNotes, setValuationNotes] = useState(initialWorkspace.valuationNotes);
  const [actionDrafts, setActionDrafts] = useState({});
  const [actionState, setActionState] = useState({ loading: false, message: "", tone: "neutral" });

  const currentAdminName = user?.fullName || user?.email || "Valuation Admin";

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        assignments,
        adminNotes,
        valuationNotes,
      }),
    );
  }, [adminNotes, assignments, storageKey, valuationNotes]);

  const fetchData = async (preferredIntakeId) => {
    try {
      setLoading(true);
      setError("");

      const [intakeResult, orderResult] = await Promise.allSettled([getAllIntakes(), getAllOrders()]);
      const intakeError = intakeResult.status === "rejected" ? intakeResult.reason : null;
      const orderError = orderResult.status === "rejected" ? orderResult.reason : null;
      const intakeStatusCode = intakeError?.response?.status;
      const orderStatusCode = orderError?.response?.status;

      const nextIntakes = intakeResult.status === "fulfilled" ? intakeResult.value.data || [] : [];
      const nextOrders =
        orderResult.status === "fulfilled" ? orderResult.value.data?.items || [] : [];

      if (intakeError) {
        console.error("Failed to refresh admin intakes", intakeError);
      }
      if (orderError) {
        console.error("Failed to refresh admin orders", orderError);
      }

      if ([intakeStatusCode, orderStatusCode].some((statusCode) => statusCode === 401 || statusCode === 403)) {
        setError("Your admin session is missing or expired. Please login again to continue.");
      } else if (intakeResult.status === "rejected" && orderResult.status === "rejected") {
        setError("Unable to load admin dashboard data right now.");
      } else if (intakeResult.status === "rejected") {
        setError("Intake queue could not be refreshed. Order metrics are still available.");
      } else if (orderResult.status === "rejected") {
        setError("Orders could not be refreshed. Intake queue is still available.");
      }

      setIntakes(nextIntakes);
      setOrders(nextOrders);
      setLastSyncedAt(new Date());
      setSelectedIntakeId((currentId) => {
        if (preferredIntakeId && nextIntakes.some((item) => item.id === preferredIntakeId)) {
          return preferredIntakeId;
        }

        if (currentId && nextIntakes.some((item) => item.id === currentId)) {
          return currentId;
        }

        return nextIntakes[0]?.id ?? null;
      });
    } catch (requestError) {
      console.error(requestError);
      setError("Unable to load admin dashboard data right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchData();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const categories = useMemo(() => {
    return [...new Set(intakes.map((item) => item.category).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b),
    );
  }, [intakes]);

  const assignedAdmins = useMemo(() => {
    return [...new Set(intakes.map((item) => getAssignedAdmin(item, assignments)).filter(Boolean))].sort(
      (a, b) => a.localeCompare(b),
    );
  }, [assignments, intakes]);

  const summaryStats = useMemo(() => {
    const acceptedStatuses = new Set([
      "seller_accepted",
      "deal_completed",
      "product_received",
      "product_verified",
      "handover_confirmed",
      "seller_wallet_credited",
    ]);
    const walletReleasePendingStatuses = new Set([
      "seller_accepted",
      "deal_completed",
      "product_received",
      "product_verified",
      "handover_confirmed",
    ]);

    return {
      total: intakes.length,
      pendingReview: intakes.filter((item) => item.status === "submitted").length,
      offerSent: intakes.filter((item) => item.status === "offer_sent").length,
      awaitingResponse: intakes.filter((item) => item.status === "offer_sent").length,
      accepted: intakes.filter((item) => acceptedStatuses.has(item.status)).length,
      productReceived: intakes.filter((item) => item.status === "product_received").length,
      walletReleasePending: intakes.filter((item) => walletReleasePendingStatuses.has(item.status)).length,
      completed: intakes.filter((item) => ["seller_wallet_credited", "deal_completed"].includes(item.status)).length,
      orders: orders.length,
    };
  }, [intakes, orders.length]);

  const filteredIntakes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const fromDate = dateFrom ? new Date(`${dateFrom}T00:00:00`) : null;
    const toDate = dateTo ? new Date(`${dateTo}T23:59:59`) : null;

    const nextItems = intakes.filter((item) => {
      const seller = item.seller || {};
      const assignment = getAssignedAdmin(item, assignments);
      const searchableFields = [
        String(item.id || ""),
        item.product_name,
        item.brand,
        item.category,
        seller.full_name,
        seller.email,
        seller.phone_number,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesQuery = !query || searchableFields.includes(query);
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
      const matchesAssignment = assignedFilter === "all" || assignment === assignedFilter;
      const matchesPayout = payoutFilter === "all" || item.fund_release_status === payoutFilter;

      const submittedDate = parseDateValue(item.submitted_at || item.updated_at);
      const matchesDateFrom = !fromDate || (submittedDate ? submittedDate >= fromDate : false);
      const matchesDateTo = !toDate || (submittedDate ? submittedDate <= toDate : false);

      return (
        matchesQuery &&
        matchesStatus &&
        matchesCategory &&
        matchesAssignment &&
        matchesPayout &&
        matchesDateFrom &&
        matchesDateTo
      );
    });

    const sortedItems = [...nextItems];
    if (sortBy === "latest") {
      sortedItems.sort((left, right) => {
        const leftDate = parseDateValue(left.submitted_at || left.updated_at)?.getTime() || left.id || 0;
        const rightDate = parseDateValue(right.submitted_at || right.updated_at)?.getTime() || right.id || 0;
        return rightDate - leftDate;
      });
    } else if (sortBy === "oldest") {
      sortedItems.sort((left, right) => {
        const leftDate = parseDateValue(left.submitted_at || left.updated_at)?.getTime() || left.id || 0;
        const rightDate = parseDateValue(right.submitted_at || right.updated_at)?.getTime() || right.id || 0;
        return leftDate - rightDate;
      });
    } else if (sortBy === "highest_price") {
      sortedItems.sort((left, right) => Number(right.expected_price || 0) - Number(left.expected_price || 0));
    } else if (sortBy === "highest_offer") {
      sortedItems.sort((left, right) => Number(right.offer_price || 0) - Number(left.offer_price || 0));
    } else if (sortBy === "pending_first") {
      sortedItems.sort((left, right) => {
        const leftPriority = getStatusSortPriority(left.status);
        const rightPriority = getStatusSortPriority(right.status);
        if (leftPriority === rightPriority) {
          return Number(right.id || 0) - Number(left.id || 0);
        }
        return leftPriority - rightPriority;
      });
    }

    return sortedItems;
  }, [
    assignedFilter,
    assignments,
    categoryFilter,
    dateFrom,
    dateTo,
    intakes,
    payoutFilter,
    searchQuery,
    sortBy,
    statusFilter,
  ]);

  const selectedIntake = useMemo(() => {
    if (!filteredIntakes.length) {
      return intakes.find((item) => item.id === selectedIntakeId) || null;
    }

    return (
      filteredIntakes.find((item) => item.id === selectedIntakeId) ||
      filteredIntakes[0] ||
      null
    );
  }, [filteredIntakes, intakes, selectedIntakeId]);

  const selectedDraft = selectedIntake ? actionDrafts[selectedIntake.id] || {} : {};
  const selectedAssignee = selectedIntake ? getAssignedAdmin(selectedIntake, assignments) : "Unassigned";
  const selectedActivity = useMemo(
    () =>
      buildActivityTimeline(
        selectedIntake,
        selectedAssignee,
        selectedIntake ? adminNotes[selectedIntake.id] : "",
        selectedIntake ? valuationNotes[selectedIntake.id] : "",
      ),
    [adminNotes, selectedAssignee, selectedIntake, valuationNotes],
  );

  const payoutQueue = useMemo(() => {
    return intakes
      .filter((item) =>
        ["seller_accepted", "deal_completed", "product_received", "product_verified", "handover_confirmed", "seller_wallet_credited"].includes(
          item.status,
        ),
      )
      .slice(0, 8);
  }, [intakes]);

  const updateDraft = (patch) => {
    if (!selectedIntake) {
      return;
    }

    setActionDrafts((currentDrafts) => ({
      ...currentDrafts,
      [selectedIntake.id]: {
        ...(currentDrafts[selectedIntake.id] || {}),
        ...patch,
      },
    }));
  };

  const runIntakeAction = async (task, successMessage, preferredId = selectedIntake?.id) => {
    try {
      setActionState({ loading: true, message: "", tone: "neutral" });
      await task();
      setActionState({ loading: false, message: successMessage, tone: "success" });
      await fetchData(preferredId);
    } catch (requestError) {
      console.error(requestError);
      setActionState({
        loading: false,
        message: requestError.response?.data?.detail || "Unable to complete that admin action.",
        tone: "error",
      });
    }
  };

  const handleSendOffer = () => {
    if (!selectedIntake) {
      return;
    }

    const offerAmount = Number(selectedDraft.offerAmount || selectedIntake.offer_price || 0);
    if (!offerAmount) {
      setActionState({
        loading: false,
        message: "Enter a valuation amount before sending the offer.",
        tone: "error",
      });
      return;
    }

    void runIntakeAction(
      () => sendOffer(selectedIntake.id, offerAmount),
      `Offer for ${selectedIntake.product_name} sent successfully.`,
    );
  };

  const handleCompleteDeal = () => {
    if (!selectedIntake) {
      return;
    }

    void runIntakeAction(
      () => completeDeal(selectedIntake.id, selectedIntake.product_name),
      `${selectedIntake.product_name} moved into completed managed resale flow.`,
    );
  };

  const handleMarkReceived = () => {
    if (!selectedIntake) {
      return;
    }

    if (!selectedDraft.receivedCondition?.trim()) {
      setActionState({
        loading: false,
        message: "Add a received condition note before marking the product as received.",
        tone: "error",
      });
      return;
    }

    void runIntakeAction(
      () => markIntakeReceived(selectedIntake.id, selectedDraft.receivedCondition.trim()),
      `Physical receipt was recorded for ${selectedIntake.product_name}.`,
    );
  };

  const handleVerifyProduct = (passed) => {
    if (!selectedIntake) {
      return;
    }

    void runIntakeAction(
      () => verifyIntake(selectedIntake.id, passed, selectedDraft.verificationNotes || ""),
      passed
        ? `${selectedIntake.product_name} passed verification.`
        : `${selectedIntake.product_name} failed verification.`,
    );
  };

  const handleConfirmOtp = () => {
    if (!selectedIntake) {
      return;
    }

    if (!selectedDraft.otpCode?.trim()) {
      setActionState({
        loading: false,
        message: "Enter the seller handover OTP before confirming it.",
        tone: "error",
      });
      return;
    }

    void runIntakeAction(
      () => confirmIntakeHandoverOtp(selectedIntake.id, selectedDraft.otpCode.trim()),
      `OTP confirmed for ${selectedIntake.product_name}.`,
    );
  };

  const handleReleaseFunds = () => {
    if (!selectedIntake) {
      return;
    }

    void runIntakeAction(
      () => releaseIntakeSellerFunds(selectedIntake.id),
      `Seller funds released for ${selectedIntake.product_name}.`,
    );
  };

  const handleAssignQueue = () => {
    const queueStatuses = new Set(["submitted", "offer_sent", "seller_accepted", "deal_completed"]);
    setAssignments((currentAssignments) => {
      const nextAssignments = { ...currentAssignments };
      filteredIntakes.forEach((item) => {
        if (!nextAssignments[item.id] && queueStatuses.has(item.status)) {
          nextAssignments[item.id] = currentAdminName;
        }
      });
      return nextAssignments;
    });
  };

  const handleExport = () => {
    const rows = filteredIntakes.map((item) => ({
      intake_id: item.id,
      seller_name: item.seller?.full_name || "Not available",
      phone: item.seller?.phone_number || "Not available",
      email: item.seller?.email || "Not available",
      product_name: item.product_name || "Not available",
      brand: item.brand || "Not available",
      category: item.category || "Not available",
      expected_price: item.expected_price || 0,
      offer_amount: item.offer_price || 0,
      status: getStatusAppearance(item.status).label,
      assigned_admin: getAssignedAdmin(item, assignments),
      fund_release_status: getFundReleaseAppearance(item.fund_release_status).label,
      next_required_action: item.next_required_action || "",
    }));

    const headers = Object.keys(rows[0] || {
      intake_id: "",
      seller_name: "",
      phone: "",
      email: "",
      product_name: "",
      brand: "",
      category: "",
      expected_price: "",
      offer_amount: "",
      status: "",
      assigned_admin: "",
      fund_release_status: "",
      next_required_action: "",
    });

    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        headers
          .map((header) => {
            const value = String(row[header] ?? "");
            return `"${value.replaceAll('"', '""')}"`;
          })
          .join(","),
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "managed-resale-valuation-dashboard.csv";
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setAssignedFilter("all");
    setPayoutFilter("all");
    setSortBy("latest");
    setDateFrom("");
    setDateTo("");
  };

  return (
    <div style={page}>
      <nav style={adminNav}>
        <div style={navInner}>
          <div style={brandBlock}>
            <span style={brandMark}>MR</span>
            <div>
              <p style={brandEyebrow}>Internal</p>
              <Link to="/" style={navBrand}>
                ManagedResale Admin
              </Link>
            </div>
          </div>

          <div style={navLinks}>
            <Link to="/" style={navLink}>
              Public Site
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/login");
              }}
              style={logoutBtn}
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div style={shell}>
        <section style={headerCard}>
          <div style={headerCopy}>
            <p style={pageEyebrow}>Valuation Operations</p>
            <h1 style={pageTitle}>Valuation Dashboard</h1>
            <p style={pageSubtitle}>
              Review seller submissions, inspect seller information, send offers, track approvals, and manage completed resale cases.
            </p>
            <p style={syncText}>
              Last synced: {lastSyncedAt ? formatDateTime(lastSyncedAt.toISOString(), "Just now") : "Not synced yet"}
            </p>
          </div>

          <div style={topActions}>
            <button type="button" style={secondaryActionButton} onClick={() => void fetchData(selectedIntake?.id)}>
              Refresh
            </button>
            <Link to="/admin/orders" style={secondaryActionLink}>
              Order & Fund Release
            </Link>
            <button type="button" style={secondaryActionButton} onClick={handleExport}>
              Export
            </button>
            <button type="button" style={primaryActionButton} onClick={handleAssignQueue}>
              Assign Queue
            </button>
          </div>
        </section>

        {error ? (
          <section style={{ ...feedbackBox, ...feedbackError }}>
            <strong style={{ display: "block", marginBottom: "4px" }}>Sync warning</strong>
            {error}
          </section>
        ) : null}

        <section style={statGrid}>
          <AdminStatCard
            label="Total Intakes"
            value={summaryStats.total}
            helper="All seller valuation requests currently visible"
            tone="navy"
          />
          <AdminStatCard
            label="Pending Review"
            value={summaryStats.pendingReview}
            helper="Submissions still waiting for valuation"
            tone="orange"
          />
          <AdminStatCard
            label="Offer Sent"
            value={summaryStats.offerSent}
            helper="Valuation offers already prepared"
            tone="indigo"
          />
          <AdminStatCard
            label="Awaiting Seller Response"
            value={summaryStats.awaitingResponse}
            helper="Cases paused until seller decision"
            tone="indigo"
          />
          <AdminStatCard
            label="Accepted"
            value={summaryStats.accepted}
            helper="Cases that moved beyond seller acceptance"
            tone="green"
          />
          <AdminStatCard
            label="Product Received"
            value={summaryStats.productReceived}
            helper="Physical intake and verification in progress"
            tone="blue"
          />
          <AdminStatCard
            label="Wallet Release Pending"
            value={summaryStats.walletReleasePending}
            helper="Accepted cases not fully credited yet"
            tone="coral"
          />
          <AdminStatCard
            label="Completed"
            value={summaryStats.completed}
            helper={`${summaryStats.orders} orders visible in the linked release workspace`}
            tone="teal"
          />
        </section>

        <section style={toolbarCard}>
          <div style={toolbarGrid}>
            <ToolbarField label="Search">
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Intake ID, seller, phone, email, or product name"
                style={input}
              />
            </ToolbarField>

            <ToolbarField label="Status">
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} style={input}>
                <option value="all">All statuses</option>
                {[...new Set(intakes.map((item) => item.status).filter(Boolean))].map((status) => (
                  <option key={status} value={status}>
                    {formatLabel(status)}
                  </option>
                ))}
              </select>
            </ToolbarField>

            <ToolbarField label="Category">
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} style={input}>
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {formatLabel(category)}
                  </option>
                ))}
              </select>
            </ToolbarField>

            <ToolbarField label="Assigned Admin">
              <select value={assignedFilter} onChange={(event) => setAssignedFilter(event.target.value)} style={input}>
                <option value="all">All assignments</option>
                {assignedAdmins.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </ToolbarField>

            <ToolbarField label="Fund Release">
              <select value={payoutFilter} onChange={(event) => setPayoutFilter(event.target.value)} style={input}>
                <option value="all">All payout states</option>
                <option value="in_progress">In progress</option>
                <option value="release_pending">Release pending</option>
                <option value="wallet_credited">Wallet credited</option>
                <option value="not_applicable">Not applicable</option>
              </select>
            </ToolbarField>

            <ToolbarField label="Sort By">
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} style={input}>
                <option value="latest">Latest first</option>
                <option value="oldest">Oldest first</option>
                <option value="highest_price">Highest expected price</option>
                <option value="highest_offer">Highest offer amount</option>
                <option value="pending_first">Pending first</option>
              </select>
            </ToolbarField>
          </div>

          <div style={toolbarGridSecondary}>
            <ToolbarField label="Date From">
              <input type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} style={input} />
            </ToolbarField>

            <ToolbarField label="Date To">
              <input type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} style={input} />
            </ToolbarField>

            <div style={toolbarMeta}>
              <span style={toolbarMetaLabel}>{filteredIntakes.length} cases</span>
              <p style={toolbarMetaText}>
                Search, status, assignment, payout, and date filters work together to narrow the working queue.
              </p>
            </div>

            <button type="button" style={resetButton} onClick={handleResetFilters}>
              Reset Filters
            </button>
          </div>
        </section>

        <section style={workspaceGrid}>
          <div style={queuePanel}>
            <div style={panelHeader}>
              <div>
                <p style={panelEyebrow}>Intake Queue</p>
                <h2 style={panelTitle}>Valuation submissions</h2>
                <p style={panelText}>
                  Browse the intake queue, then use the detail rail to inspect seller information and push the workflow forward.
                </p>
              </div>
              <span style={panelCountBadge}>{filteredIntakes.length} visible</span>
            </div>

            {loading ? (
              <div style={emptyState}>Loading valuation submissions...</div>
            ) : filteredIntakes.length === 0 ? (
              <div style={emptyState}>
                <strong style={emptyStateTitle}>No submissions found for this filter.</strong>
                <p style={emptyStateText}>Try changing the status filters or search keywords, then reset filters if needed.</p>
                <button type="button" style={emptyStateButton} onClick={handleResetFilters}>
                  Reset Filters
                </button>
              </div>
            ) : (
              <div style={tableWrap}>
                <table style={table}>
                  <thead>
                    <tr>
                      <TableHeader>Intake ID</TableHeader>
                      <TableHeader>Date Submitted</TableHeader>
                      <TableHeader>Seller Name</TableHeader>
                      <TableHeader>Phone</TableHeader>
                      <TableHeader>Email</TableHeader>
                      <TableHeader>Address</TableHeader>
                      <TableHeader>Product Name</TableHeader>
                      <TableHeader>Brand</TableHeader>
                      <TableHeader>Category</TableHeader>
                      <TableHeader>Expected Price</TableHeader>
                      <TableHeader>Condition</TableHeader>
                      <TableHeader>Current Status</TableHeader>
                      <TableHeader>Assigned Admin</TableHeader>
                      <TableHeader>Offer Amount</TableHeader>
                      <TableHeader>Fund Release</TableHeader>
                      <TableHeader>Actions</TableHeader>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIntakes.map((item) => {
                      const isSelected = selectedIntake?.id === item.id;
                      const seller = item.seller || {};
                      const assignment = getAssignedAdmin(item, assignments);
                      return (
                        <tr
                          key={item.id}
                          style={{
                            ...tableRow,
                            ...(isSelected ? tableRowSelected : null),
                          }}
                        >
                          <TableCell>#{item.id}</TableCell>
                          <TableCell>{formatDateTime(item.submitted_at, "Not captured")}</TableCell>
                          <TableCell>{seller.full_name || `Seller #${item.seller_id}`}</TableCell>
                          <TableCell>{seller.phone_number || "Not on file"}</TableCell>
                          <TableCell>{seller.email || "Not on file"}</TableCell>
                          <TableCell>{seller.address || "Not on file"}</TableCell>
                          <TableCell>{item.product_name || "Not available"}</TableCell>
                          <TableCell>{item.brand || "Not provided"}</TableCell>
                          <TableCell>{formatLabel(item.category)}</TableCell>
                          <TableCell>{formatCurrency(item.expected_price || 0)}</TableCell>
                          <TableCell>{formatLabel(item.condition)}</TableCell>
                          <TableCell>
                            <Pill config={getStatusAppearance(item.status)} />
                          </TableCell>
                          <TableCell>{assignment}</TableCell>
                          <TableCell>
                            {Number(item.offer_price || 0) > 0 ? formatCurrency(item.offer_price) : "Pending"}
                          </TableCell>
                          <TableCell>
                            <Pill config={getFundReleaseAppearance(item.fund_release_status)} />
                          </TableCell>
                          <TableCell>
                            <button type="button" style={rowActionButton} onClick={() => setSelectedIntakeId(item.id)}>
                              {isSelected ? "Selected" : "View"}
                            </button>
                          </TableCell>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <aside style={detailPanel}>
            <div style={panelHeader}>
              <div>
                <p style={panelEyebrow}>Selected Case</p>
                <h2 style={panelTitle}>Seller & intake details</h2>
                <p style={panelText}>
                  Inspect seller information, review valuation context, and run the next action without leaving the queue.
                </p>
              </div>
              {selectedIntake && <span style={panelCountBadge}>#{selectedIntake.id}</span>}
            </div>

            {!selectedIntake ? (
              <div style={emptyStateDetail}>Choose an intake from the queue to inspect full seller and product details.</div>
            ) : (
              <>
                <section style={detailHero}>
                  <img
                    src={getImageUrl(selectedIntake.image?.image_path || null)}
                    alt={selectedIntake.product_name}
                    style={detailHeroImage}
                    onError={(event) => {
                      event.target.src = "https://placehold.co/640x480/f8fafc/0f172a?text=ManagedResale";
                    }}
                  />
                  <div style={detailHeroCopy}>
                    <div style={detailHeroMetaRow}>
                      <Pill config={getStatusAppearance(selectedIntake.status)} />
                      <Pill config={getFundReleaseAppearance(selectedIntake.fund_release_status)} />
                    </div>
                    <h3 style={detailHeroTitle}>{selectedIntake.product_name}</h3>
                    <p style={detailHeroText}>
                      {selectedIntake.brand || "Brand not provided"} • {formatLabel(selectedIntake.category)} •{" "}
                      {formatLabel(selectedIntake.condition)}
                    </p>
                    <p style={detailHeroTextMuted}>{selectedIntake.next_required_action}</p>
                  </div>
                </section>

                {actionState.message && (
                  <div
                    style={{
                      ...feedbackBox,
                      ...(actionState.tone === "success" ? feedbackSuccess : feedbackError),
                    }}
                  >
                    {actionState.message}
                  </div>
                )}

                <DetailGroup title="Workflow Actions" description="Only the actions relevant to the current stage are shown here.">
                  <ActionWorkspace
                    actionState={actionState}
                    draft={selectedDraft}
                    intake={selectedIntake}
                    onChangeDraft={updateDraft}
                    onCompleteDeal={handleCompleteDeal}
                    onConfirmOtp={handleConfirmOtp}
                    onMarkReceived={handleMarkReceived}
                    onReleaseFunds={handleReleaseFunds}
                    onSendOffer={handleSendOffer}
                    onVerifyProduct={handleVerifyProduct}
                  />
                </DetailGroup>

                <DetailGroup title="Seller Details" description="Contact and payout context used by admins and valuation staff.">
                  <DetailRow label="Full Name" value={selectedIntake.seller?.full_name || `Seller #${selectedIntake.seller_id}`} />
                  <DetailRow label="Phone Number" value={selectedIntake.seller?.phone_number || "Not on file"} />
                  <DetailRow label="Email Address" value={selectedIntake.seller?.email || "Not on file"} />
                  <DetailRow label="Full Address" value={selectedIntake.seller?.address || "Not on file"} />
                  <DetailRow label="City / Region" value={[selectedIntake.seller?.city, selectedIntake.seller?.region].filter(Boolean).join(", ") || "Not on file"} />
                  <DetailRow label="Joined Date" value={formatDateTime(selectedIntake.seller?.joined_date, "Not captured")} />
                  <DetailRow label="Seller Verification" value={selectedIntake.seller?.verification_status || "Standard"} />
                  <DetailRow label="Preferred Payout Method" value={describePayoutMethod(selectedIntake.payout_account)} />
                  <DetailRow label="Wallet Balance" value={formatCurrency(selectedIntake.wallet?.available_balance || 0)} />
                  <DetailRow label="Past Submissions" value={String(selectedIntake.seller_metrics?.past_submissions || 0)} />
                  <DetailRow label="Completed Sales" value={String(selectedIntake.seller_metrics?.completed_sales || 0)} />
                </DetailGroup>

                <DetailGroup title="Product Details" description="The intake information that the valuation team works from first.">
                  <DetailRow label="Product Name" value={selectedIntake.product_name || "Not available"} />
                  <DetailRow label="Brand" value={selectedIntake.brand || "Not provided"} />
                  <DetailRow label="Category" value={formatLabel(selectedIntake.category)} />
                  <DetailRow label="Condition" value={formatLabel(selectedIntake.condition)} />
                  <DetailRow label="Seller Expected Price" value={formatCurrency(selectedIntake.expected_price || 0)} />
                  <DetailRow label="Description" value="Not provided in the current intake feed." />
                  <DetailRow label="Seller Notes" value="No free-form seller notes are available in the current intake feed." />
                </DetailGroup>

                <DetailGroup title="Valuation Details" description="Offer readiness, review ownership, and internal valuation context.">
                  <DetailRow label="Assigned Valuation Team Member" value={selectedAssignee} />
                  <DetailRow label="Internal Estimated Value" value={Number(selectedIntake.offer_price || 0) > 0 ? formatCurrency(selectedIntake.offer_price) : "Pending"} />
                  <DetailRow label="Offer Amount" value={Number(selectedIntake.offer_price || 0) > 0 ? formatCurrency(selectedIntake.offer_price) : "Pending"} />
                  <DetailRow label="Margin / Resale Estimate" value="Set during listing and buyer-side pricing review." />
                  <DetailRow label="Internal Notes" value={selectedIntake.pricing_note || "No structured valuation note yet."} />
                  <DetailRow label="Review History" value={`${selectedActivity.length} timeline events currently visible`} />
                </DetailGroup>

                <DetailGroup title="Workflow Details" description="Operational progress and the next required step for this case.">
                  <DetailRow label="Current Stage" value={getStatusAppearance(selectedIntake.status).label} />
                  <DetailRow label="Submitted Date & Time" value={formatDateTime(selectedIntake.submitted_at)} />
                  <DetailRow label="Last Updated" value={formatDateTime(selectedIntake.updated_at)} />
                  <DetailRow label="Next Required Action" value={selectedIntake.next_required_action || "Follow the next visible workflow action."} />
                  <DetailRow label="OTP Verification Status" value={selectedIntake.status === "handover_confirmed" || selectedIntake.status === "seller_wallet_credited" ? "Verified" : "Pending"} />
                  <DetailRow label="Product Received Status" value={selectedIntake.status === "product_received" || getStatusSortPriority(selectedIntake.status) > getStatusSortPriority("product_received") ? "Received" : "Pending"} />
                  <DetailRow label="Fund Release Status" value={getFundReleaseAppearance(selectedIntake.fund_release_status).label} />
                </DetailGroup>

                <DetailGroup title="Notes & Collaboration" description="Keep local admin and valuation notes together with the active case.">
                  <div style={notesGrid}>
                    <label style={noteField}>
                      <span style={noteLabel}>Assigned To</span>
                      <select
                        value={selectedAssignee === "Unassigned" ? "" : selectedAssignee}
                        onChange={(event) =>
                          setAssignments((currentAssignments) => ({
                            ...currentAssignments,
                            [selectedIntake.id]: event.target.value || "Unassigned",
                          }))
                        }
                        style={input}
                      >
                        <option value="">Unassigned</option>
                        <option value={currentAdminName}>{currentAdminName}</option>
                        <option value="Valuation Queue">Valuation Queue</option>
                        <option value="Senior Review">Senior Review</option>
                      </select>
                    </label>

                    <label style={noteField}>
                      <span style={noteLabel}>Last Updated By</span>
                      <input type="text" value={selectedAssignee} readOnly style={inputReadOnly} />
                    </label>

                    <label style={noteFieldFull}>
                      <span style={noteLabel}>Internal Admin Note</span>
                      <textarea
                        rows={4}
                        value={adminNotes[selectedIntake.id] || ""}
                        onChange={(event) =>
                          setAdminNotes((currentNotes) => ({
                            ...currentNotes,
                            [selectedIntake.id]: event.target.value,
                          }))
                        }
                        style={textarea}
                        placeholder="Record queue context, seller follow-up details, or case coordination notes."
                      />
                    </label>

                    <label style={noteFieldFull}>
                      <span style={noteLabel}>Valuation Note</span>
                      <textarea
                        rows={4}
                        value={valuationNotes[selectedIntake.id] || ""}
                        onChange={(event) =>
                          setValuationNotes((currentNotes) => ({
                            ...currentNotes,
                            [selectedIntake.id]: event.target.value,
                          }))
                        }
                        style={textarea}
                        placeholder="Capture valuation reasoning, resale assumptions, or review history for the team."
                      />
                    </label>
                  </div>
                  <p style={noteHint}>Notes save automatically in this admin workspace on the current machine.</p>
                </DetailGroup>

                <DetailGroup title="Activity Timeline" description="A quick read of the most important workflow milestones.">
                  <div style={timeline}>
                    {selectedActivity.map((entry) => (
                      <TimelineEntry key={`${entry.title}-${entry.meta}`} entry={entry} />
                    ))}
                  </div>
                </DetailGroup>
              </>
            )}
          </aside>
        </section>

        <section style={payoutSection}>
          <div style={panelHeader}>
            <div>
              <p style={panelEyebrow}>Fund Release Queue</p>
              <h2 style={panelTitle}>Operational payout visibility</h2>
              <p style={panelText}>
                Monitor accepted, received, verified, and credited cases without leaving the valuation dashboard.
              </p>
            </div>
            <Link to="/admin/orders" style={secondaryActionLinkInline}>
              Open Full Release Workspace
            </Link>
          </div>

          {payoutQueue.length === 0 ? (
            <div style={emptyStateCompact}>No payout-linked cases are visible right now.</div>
          ) : (
            <div style={payoutGrid}>
              {payoutQueue.map((item) => (
                <article key={item.id} style={payoutCard}>
                  <div style={payoutCardTop}>
                    <div>
                      <p style={payoutCardEyebrow}>Case #{item.id}</p>
                      <h3 style={payoutCardTitle}>{item.product_name}</h3>
                    </div>
                    <Pill config={getFundReleaseAppearance(item.fund_release_status)} />
                  </div>
                  <div style={payoutInfoGrid}>
                    <DetailRowCompact label="Seller" value={item.seller?.full_name || `Seller #${item.seller_id}`} />
                    <DetailRowCompact label="Product" value={item.product_name} />
                    <DetailRowCompact label="Credited Amount" value={Number(item.offer_price || 0) > 0 ? formatCurrency(item.offer_price) : "Pending"} />
                    <DetailRowCompact label="Payout Method" value={describePayoutMethod(item.payout_account)} />
                    <DetailRowCompact label="Payout Status" value={getFundReleaseAppearance(item.fund_release_status).label} />
                    <DetailRowCompact label="Release Date" value={formatDateTime(item.updated_at)} />
                    <DetailRowCompact label="Released By" value={getAssignedAdmin(item, assignments)} />
                    <DetailRowCompact
                      label="OTP Verified"
                      value={item.status === "handover_confirmed" || item.status === "seller_wallet_credited" ? "Yes" : "No"}
                    />
                  </div>
                  <button type="button" style={rowActionButton} onClick={() => setSelectedIntakeId(item.id)}>
                    View Case
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function describePayoutMethod(payoutAccount) {
  if (!payoutAccount) {
    return "Not on file";
  }

  if (payoutAccount.account_type === "bank") {
    return [payoutAccount.bank_name, payoutAccount.account_number].filter(Boolean).join(" • ") || "Bank account";
  }

  if (payoutAccount.account_type === "wallet") {
    return [payoutAccount.wallet_provider, payoutAccount.wallet_id_or_phone].filter(Boolean).join(" • ") || "Wallet";
  }

  return formatLabel(payoutAccount.account_type, "Not on file");
}

function ActionWorkspace({
  actionState,
  draft,
  intake,
  onChangeDraft,
  onCompleteDeal,
  onConfirmOtp,
  onMarkReceived,
  onReleaseFunds,
  onSendOffer,
  onVerifyProduct,
}) {
  if (!intake) {
    return null;
  }

  const isBusy = actionState.loading;

  if (intake.status === "submitted" || intake.status === "offer_sent") {
    return (
      <div style={actionCard}>
        <p style={actionText}>
          {intake.status === "submitted"
            ? "This case is ready for valuation. Enter an offer amount and push the offer to the seller."
            : "The case is currently waiting for the seller response. You can resend or revise the offer if needed."}
        </p>
        <label style={actionField}>
          <span style={noteLabel}>Offer Amount</span>
          <input
            type="number"
            value={draft.offerAmount ?? intake.offer_price ?? ""}
            onChange={(event) => onChangeDraft({ offerAmount: event.target.value })}
            placeholder="Enter valuation amount"
            style={input}
          />
        </label>
        <div style={actionRow}>
          <button type="button" style={primaryInlineButton} onClick={onSendOffer} disabled={isBusy}>
            {isBusy ? "Saving..." : intake.status === "submitted" ? "Send Offer" : "Update Offer"}
          </button>
        </div>
      </div>
    );
  }

  if (intake.status === "seller_accepted") {
    return (
      <div style={actionCard}>
        <p style={actionText}>
          Move the accepted case into the deal-completion or physical-receipt workflow.
        </p>
        <div style={actionRow}>
          <button type="button" style={primaryInlineButton} onClick={onCompleteDeal} disabled={isBusy}>
            {isBusy ? "Updating..." : "Complete Deal & Create Listing"}
          </button>
        </div>
      </div>
    );
  }

  if (intake.status === "deal_completed") {
    return (
      <div style={actionCard}>
        <p style={actionText}>
          The deal is already completed. Continue with physical receipt when the company receives the product.
        </p>
        <label style={actionField}>
          <span style={noteLabel}>Received Condition</span>
          <input
            type="text"
            value={draft.receivedCondition || ""}
            onChange={(event) => onChangeDraft({ receivedCondition: event.target.value })}
            placeholder="Example: Good, matches seller photos"
            style={input}
          />
        </label>
        <div style={actionRow}>
          <button type="button" style={secondaryInlineButton} onClick={onMarkReceived} disabled={isBusy}>
            {isBusy ? "Updating..." : "Mark Product Received"}
          </button>
        </div>
      </div>
    );
  }

  if (intake.status === "product_received") {
    return (
      <div style={actionCard}>
        <p style={actionText}>Verification is the next required step. Capture notes and then pass or fail the product.</p>
        <label style={actionField}>
          <span style={noteLabel}>Verification Notes</span>
          <textarea
            rows={4}
            value={draft.verificationNotes || ""}
            onChange={(event) => onChangeDraft({ verificationNotes: event.target.value })}
            placeholder="Document what the team verified physically before final approval."
            style={textarea}
          />
        </label>
        <div style={actionRow}>
          <button type="button" style={primaryInlineButton} onClick={() => onVerifyProduct(true)} disabled={isBusy}>
            {isBusy ? "Saving..." : "Pass Verification"}
          </button>
          <button type="button" style={dangerInlineButton} onClick={() => onVerifyProduct(false)} disabled={isBusy}>
            {isBusy ? "Saving..." : "Fail Verification"}
          </button>
        </div>
      </div>
    );
  }

  if (intake.status === "product_verified") {
    return (
      <div style={actionCard}>
        <p style={actionText}>Verification is complete. Confirm the seller handover OTP to unlock the payout step.</p>
        <label style={actionField}>
          <span style={noteLabel}>Seller OTP</span>
          <input
            type="text"
            value={draft.otpCode || ""}
            onChange={(event) => onChangeDraft({ otpCode: event.target.value })}
            placeholder="Enter 6-digit OTP"
            style={input}
          />
        </label>
        <div style={actionRow}>
          <button type="button" style={primaryInlineButton} onClick={onConfirmOtp} disabled={isBusy}>
            {isBusy ? "Saving..." : "Verify OTP"}
          </button>
        </div>
      </div>
    );
  }

  if (intake.status === "handover_confirmed") {
    return (
      <div style={actionCard}>
        <p style={actionText}>The OTP is confirmed and the seller wallet can now be credited.</p>
        <div style={actionRow}>
          <button type="button" style={primaryInlineButton} onClick={onReleaseFunds} disabled={isBusy}>
            {isBusy ? "Releasing..." : "Credit Seller Wallet"}
          </button>
        </div>
      </div>
    );
  }

  if (intake.status === "seller_wallet_credited") {
    return (
      <div style={actionCardStatic}>
        Seller funds are already credited. This case now only needs final operational closure and audit review if required.
      </div>
    );
  }

  if (intake.status === "seller_rejected" || intake.status === "product_rejected") {
    return (
      <div style={actionCardStatic}>
        This case is currently closed from the seller or verification side. No further operational actions are available from the valuation queue.
      </div>
    );
  }

  return <div style={actionCardStatic}>No contextual actions are available for the current stage.</div>;
}

function AdminStatCard({ helper, label, tone, value }) {
  const toneMap = {
    navy: { background: "rgba(8, 18, 37, 0.08)", color: "#0F172A", iconBg: "#E2E8F0" },
    orange: { background: "rgba(249, 115, 22, 0.12)", color: "#C2410C", iconBg: "rgba(249, 115, 22, 0.18)" },
    indigo: { background: "rgba(99, 91, 255, 0.12)", color: "#4F46E5", iconBg: "rgba(99, 91, 255, 0.18)" },
    green: { background: "rgba(20, 184, 166, 0.12)", color: "#0F766E", iconBg: "rgba(20, 184, 166, 0.18)" },
    blue: { background: "rgba(59, 130, 246, 0.12)", color: "#2563EB", iconBg: "rgba(59, 130, 246, 0.18)" },
    coral: { background: "rgba(248, 113, 113, 0.12)", color: "#B91C1C", iconBg: "rgba(248, 113, 113, 0.18)" },
    teal: { background: "rgba(20, 184, 166, 0.12)", color: "#0F766E", iconBg: "rgba(20, 184, 166, 0.18)" },
  };

  const config = toneMap[tone] || toneMap.navy;

  return (
    <article style={statCard}>
      <div style={statTop}>
        <div>
          <p style={statLabel}>{label}</p>
          <p style={statValue}>{value}</p>
        </div>
        <span style={{ ...statIcon, background: config.iconBg, color: config.color }}>
          <span style={statIconDot} />
        </span>
      </div>
      <p style={{ ...statHelper, color: config.color }}>{helper}</p>
    </article>
  );
}

function ToolbarField({ children, label }) {
  return (
    <label style={toolbarField}>
      <span style={toolbarLabel}>{label}</span>
      {children}
    </label>
  );
}

function TableHeader({ children }) {
  return <th style={tableHeader}>{children}</th>;
}

function TableCell({ children }) {
  return <td style={tableCell}>{children}</td>;
}

function Pill({ config }) {
  return (
    <span
      style={{
        ...pill,
        background: config.background,
        borderColor: config.borderColor,
        color: config.color,
      }}
    >
      {config.label}
    </span>
  );
}

function DetailGroup({ children, description, title }) {
  return (
    <section style={detailGroup}>
      <div>
        <h3 style={detailGroupTitle}>{title}</h3>
        {description && <p style={detailGroupText}>{description}</p>}
      </div>
      {children}
    </section>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={detailRow}>
      <span style={detailLabel}>{label}</span>
      <span style={detailValue}>{value}</span>
    </div>
  );
}

function DetailRowCompact({ label, value }) {
  return (
    <div style={detailRowCompact}>
      <span style={detailCompactLabel}>{label}</span>
      <strong style={detailCompactValue}>{value}</strong>
    </div>
  );
}

function TimelineEntry({ entry }) {
  const toneMap = {
    neutral: "#64748B",
    indigo: "#4F46E5",
    green: "#0F766E",
    blue: "#2563EB",
    red: "#B91C1C",
  };

  const color = toneMap[entry.tone] || toneMap.neutral;

  return (
    <div style={timelineEntry}>
      <span style={{ ...timelineDot, background: color }} />
      <div style={timelineCopy}>
        <div style={timelineTop}>
          <strong style={timelineTitle}>{entry.title}</strong>
          <span style={timelineMeta}>{entry.meta}</span>
        </div>
        <p style={timelineBody}>{entry.body}</p>
      </div>
    </div>
  );
}

const page = {
  minHeight: "100vh",
  background: "#F5F7FB",
};

const adminNav = {
  background: "#081225",
  borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
};

const navInner = {
  width: "min(1560px, calc(100% - 40px))",
  margin: "0 auto",
  minHeight: "78px",
  display: "flex",
  justifyContent: "space-between",
  gap: "20px",
  alignItems: "center",
  flexWrap: "wrap",
  padding: "12px 0",
};

const brandBlock = {
  display: "flex",
  alignItems: "center",
  gap: "14px",
};

const brandMark = {
  width: "42px",
  height: "42px",
  borderRadius: "14px",
  display: "grid",
  placeItems: "center",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  fontWeight: 900,
  letterSpacing: "0.08em",
};

const brandEyebrow = {
  margin: 0,
  color: "#93C5FD",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const navBrand = {
  color: "#FFFFFF",
  textDecoration: "none",
  fontWeight: 800,
  fontSize: "15px",
};

const navLinks = {
  display: "flex",
  gap: "12px",
  alignItems: "center",
  flexWrap: "wrap",
};

const navLink = {
  color: "#CBD5E1",
  textDecoration: "none",
  fontWeight: 700,
  fontSize: "12px",
  padding: "9px 14px",
  borderRadius: "999px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  background: "rgba(255, 255, 255, 0.03)",
};

const logoutBtn = {
  minHeight: "36px",
  padding: "0 18px",
  borderRadius: "999px",
  border: "1px solid rgba(248, 113, 113, 0.18)",
  background: "rgba(248, 113, 113, 0.08)",
  color: "#FCA5A5",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
};

const shell = {
  width: "min(1560px, calc(100% - 40px))",
  margin: "0 auto",
  padding: "32px 0 48px",
  display: "grid",
  gap: "24px",
};

const headerCard = {
  display: "flex",
  justifyContent: "space-between",
  gap: "20px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const headerCopy = {
  flex: "1 1 760px",
  minWidth: 0,
};

const pageEyebrow = {
  margin: 0,
  color: "#635BFF",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const pageTitle = {
  margin: "10px 0 8px",
  color: "#0F172A",
  fontSize: "26px",
  lineHeight: 1.12,
  letterSpacing: "-0.03em",
  fontWeight: 800,
};

const pageSubtitle = {
  margin: 0,
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.5,
  maxWidth: "860px",
};

const syncText = {
  margin: "12px 0 0",
  color: "#64748B",
  fontSize: "12px",
};

const topActions = {
  display: "flex",
  gap: "12px",
  alignItems: "center",
  flexWrap: "wrap",
};

const sharedTopButton = {
  minHeight: "40px",
  padding: "0 18px",
  borderRadius: "999px",
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 800,
  fontSize: "12px",
};

const secondaryActionButton = {
  ...sharedTopButton,
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  color: "#0F172A",
  cursor: "pointer",
};

const secondaryActionLink = {
  ...sharedTopButton,
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  color: "#0F172A",
};

const secondaryActionLinkInline = {
  ...sharedTopButton,
  minHeight: "40px",
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  color: "#0F172A",
};

const primaryActionButton = {
  ...sharedTopButton,
  border: "none",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  boxShadow: "0 18px 30px rgba(99, 91, 255, 0.18)",
  cursor: "pointer",
};

const statGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
  gap: "16px",
};

const statCard = {
  borderRadius: "24px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "20px",
  display: "grid",
  gap: "12px",
};

const statTop = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  alignItems: "flex-start",
};

const statLabel = {
  margin: 0,
  color: "#64748B",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const statValue = {
  margin: "12px 0 0",
  color: "#0F172A",
  fontSize: "24px",
  lineHeight: 1.08,
  fontWeight: 800,
  letterSpacing: "-0.03em",
};

const statHelper = {
  margin: 0,
  fontSize: "12px",
  lineHeight: 1.45,
};

const statIcon = {
  width: "42px",
  height: "42px",
  borderRadius: "14px",
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
};

const statIconDot = {
  width: "10px",
  height: "10px",
  borderRadius: "999px",
  background: "currentColor",
};

const toolbarCard = {
  borderRadius: "28px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "24px",
  display: "grid",
  gap: "18px",
};

const toolbarGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
  gap: "14px",
};

const toolbarGridSecondary = {
  display: "grid",
  gridTemplateColumns: "180px 180px minmax(0, 1fr) auto",
  gap: "14px",
  alignItems: "end",
};

const toolbarField = {
  display: "grid",
  gap: "8px",
};

const toolbarLabel = {
  color: "#475569",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const toolbarMeta = {
  display: "grid",
  gap: "6px",
  alignContent: "end",
};

const toolbarMetaLabel = {
  color: "#0F172A",
  fontWeight: 800,
};

const toolbarMetaText = {
  margin: 0,
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.5,
};

const resetButton = {
  minHeight: "40px",
  padding: "0 18px",
  borderRadius: "999px",
  border: "1px solid #DCE4F3",
  background: "#F8FAFC",
  color: "#0F172A",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
};

const input = {
  width: "100%",
  minHeight: "42px",
  boxSizing: "border-box",
  borderRadius: "14px",
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  color: "#0F172A",
  padding: "0 14px",
  fontSize: "13px",
  outline: "none",
};

const inputReadOnly = {
  ...input,
  background: "#F8FAFC",
  color: "#334155",
};

const textarea = {
  width: "100%",
  boxSizing: "border-box",
  borderRadius: "14px",
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  color: "#0F172A",
  padding: "12px 14px",
  fontSize: "13px",
  lineHeight: 1.55,
  fontFamily: "inherit",
  resize: "vertical",
  outline: "none",
};

const workspaceGrid = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.45fr) minmax(380px, 0.92fr)",
  gap: "24px",
  alignItems: "start",
};

const queuePanel = {
  borderRadius: "30px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "24px",
  display: "grid",
  gap: "18px",
  minWidth: 0,
};

const detailPanel = {
  borderRadius: "30px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "24px",
  display: "grid",
  gap: "18px",
  minWidth: 0,
};

const panelHeader = {
  display: "flex",
  justifyContent: "space-between",
  gap: "14px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const panelEyebrow = {
  margin: 0,
  color: "#635BFF",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const panelTitle = {
  margin: "10px 0 6px",
  color: "#0F172A",
  fontSize: "16px",
  lineHeight: 1.12,
  letterSpacing: "-0.02em",
  fontWeight: 800,
};

const panelText = {
  margin: 0,
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.45,
  maxWidth: "740px",
};

const panelCountBadge = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "34px",
  padding: "0 12px",
  borderRadius: "999px",
  background: "#F1F5F9",
  border: "1px solid #E2E8F0",
  color: "#334155",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const emptyState = {
  minHeight: "280px",
  borderRadius: "24px",
  border: "1px dashed #D8E1EE",
  background: "#FBFCFE",
  display: "grid",
  placeItems: "center",
  padding: "28px",
  textAlign: "center",
};

const emptyStateTitle = {
  color: "#0F172A",
  display: "block",
  marginBottom: "8px",
};

const emptyStateText = {
  margin: "0 0 14px",
  color: "#64748B",
  maxWidth: "520px",
  lineHeight: 1.75,
};

const emptyStateButton = {
  minHeight: "42px",
  padding: "0 16px",
  borderRadius: "999px",
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  color: "#0F172A",
  fontWeight: 800,
  cursor: "pointer",
};

const emptyStateDetail = {
  minHeight: "280px",
  borderRadius: "22px",
  border: "1px dashed #D8E1EE",
  background: "#FBFCFE",
  display: "grid",
  placeItems: "center",
  padding: "24px",
  textAlign: "center",
  color: "#64748B",
  lineHeight: 1.75,
};

const tableWrap = {
  overflowX: "auto",
  borderRadius: "24px",
  border: "1px solid #EDF2F7",
};

const table = {
  width: "100%",
  borderCollapse: "collapse",
  minWidth: "1680px",
  background: "#FFFFFF",
};

const tableHeader = {
  textAlign: "left",
  padding: "14px 16px",
  background: "#F8FAFC",
  color: "#475569",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  borderBottom: "1px solid #E2E8F0",
  whiteSpace: "nowrap",
};

const tableCell = {
  padding: "14px 16px",
  color: "#0F172A",
  fontSize: "12px",
  borderBottom: "1px solid #EDF2F7",
  whiteSpace: "nowrap",
  verticalAlign: "top",
};

const tableRow = {
  background: "#FFFFFF",
};

const tableRowSelected = {
  background: "#F8FAFF",
};

const rowActionButton = {
  minHeight: "40px",
  padding: "0 12px",
  borderRadius: "999px",
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  color: "#4F46E5",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
};

const pill = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "30px",
  padding: "0 10px",
  borderRadius: "999px",
  border: "1px solid",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  whiteSpace: "nowrap",
};

const detailHero = {
  display: "grid",
  gridTemplateColumns: "104px minmax(0, 1fr)",
  gap: "16px",
  alignItems: "center",
  padding: "16px",
  borderRadius: "24px",
  background: "#FBFCFE",
  border: "1px solid #EDF2F7",
};

const detailHeroImage = {
  width: "104px",
  height: "104px",
  borderRadius: "20px",
  objectFit: "cover",
  background: "#F8FAFC",
};

const detailHeroCopy = {
  minWidth: 0,
  display: "grid",
  gap: "10px",
};

const detailHeroMetaRow = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  alignItems: "center",
};

const detailHeroTitle = {
  margin: 0,
  color: "#0F172A",
  fontSize: "16px",
  lineHeight: 1.2,
  fontWeight: 800,
  overflowWrap: "anywhere",
};

const detailHeroText = {
  margin: 0,
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.45,
};

const detailHeroTextMuted = {
  margin: 0,
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.45,
};

const feedbackBox = {
  padding: "14px 16px",
  borderRadius: "18px",
  fontWeight: 700,
  fontSize: "12px",
  lineHeight: 1.45,
};

const feedbackSuccess = {
  background: "rgba(20, 184, 166, 0.12)",
  border: "1px solid rgba(20, 184, 166, 0.18)",
  color: "#0F766E",
};

const feedbackError = {
  background: "rgba(248, 113, 113, 0.12)",
  border: "1px solid rgba(248, 113, 113, 0.18)",
  color: "#B91C1C",
};

const detailGroup = {
  borderRadius: "24px",
  background: "#FBFCFE",
  border: "1px solid #EDF2F7",
  padding: "20px",
  display: "grid",
  gap: "16px",
};

const detailGroupTitle = {
  margin: 0,
  color: "#0F172A",
  fontSize: "14px",
  fontWeight: 800,
};

const detailGroupText = {
  margin: "8px 0 0",
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.45,
};

const detailRow = {
  display: "flex",
  justifyContent: "space-between",
  gap: "14px",
  paddingBottom: "12px",
  borderBottom: "1px solid #EDF2F7",
};

const detailLabel = {
  color: "#64748B",
  fontSize: "12px",
  fontWeight: 700,
};

const detailValue = {
  color: "#0F172A",
  fontSize: "12px",
  fontWeight: 800,
  textAlign: "right",
  overflowWrap: "anywhere",
};

const notesGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "14px",
};

const noteField = {
  display: "grid",
  gap: "8px",
};

const noteFieldFull = {
  display: "grid",
  gap: "8px",
  gridColumn: "1 / -1",
};

const noteLabel = {
  color: "#475569",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const noteHint = {
  margin: 0,
  color: "#94A3B8",
  fontSize: "11.5px",
};

const timeline = {
  display: "grid",
  gap: "14px",
};

const timelineEntry = {
  display: "grid",
  gridTemplateColumns: "14px minmax(0, 1fr)",
  gap: "12px",
  alignItems: "start",
};

const timelineDot = {
  width: "10px",
  height: "10px",
  borderRadius: "999px",
  marginTop: "6px",
};

const timelineCopy = {
  display: "grid",
  gap: "6px",
};

const timelineTop = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  alignItems: "center",
  flexWrap: "wrap",
};

const timelineTitle = {
  color: "#0F172A",
  fontSize: "12px",
  fontWeight: 800,
};

const timelineMeta = {
  color: "#94A3B8",
  fontSize: "11.5px",
};

const timelineBody = {
  margin: 0,
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.45,
};

const actionCard = {
  display: "grid",
  gap: "14px",
};

const actionCardStatic = {
  padding: "16px",
  borderRadius: "18px",
  background: "#FFFFFF",
  border: "1px solid #E2E8F0",
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.45,
};

const actionText = {
  margin: 0,
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.45,
};

const actionField = {
  display: "grid",
  gap: "8px",
};

const actionRow = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
};

const sharedInlineButton = {
  minHeight: "40px",
  padding: "0 16px",
  borderRadius: "999px",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
};

const primaryInlineButton = {
  ...sharedInlineButton,
  border: "none",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  boxShadow: "0 16px 28px rgba(99, 91, 255, 0.18)",
};

const secondaryInlineButton = {
  ...sharedInlineButton,
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  color: "#0F172A",
};

const dangerInlineButton = {
  ...sharedInlineButton,
  border: "1px solid rgba(248, 113, 113, 0.18)",
  background: "rgba(248, 113, 113, 0.08)",
  color: "#B91C1C",
};

const payoutSection = {
  borderRadius: "30px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "24px",
  display: "grid",
  gap: "18px",
};

const emptyStateCompact = {
  padding: "24px",
  borderRadius: "20px",
  border: "1px dashed #D8E1EE",
  background: "#FBFCFE",
  color: "#64748B",
  textAlign: "center",
};

const payoutGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "14px",
};

const payoutCard = {
  borderRadius: "24px",
  background: "#FBFCFE",
  border: "1px solid #EDF2F7",
  padding: "18px",
  display: "grid",
  gap: "14px",
};

const payoutCardTop = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  alignItems: "flex-start",
};

const payoutCardEyebrow = {
  margin: 0,
  color: "#64748B",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const payoutCardTitle = {
  margin: "8px 0 0",
  color: "#0F172A",
  fontSize: "16px",
  lineHeight: 1.2,
  fontWeight: 800,
};

const payoutInfoGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "12px",
};

const detailRowCompact = {
  display: "grid",
  gap: "4px",
};

const detailCompactLabel = {
  color: "#64748B",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const detailCompactValue = {
  color: "#0F172A",
  fontSize: "12px",
  lineHeight: 1.45,
  fontWeight: 800,
  overflowWrap: "anywhere",
};

export default AdminPage;
