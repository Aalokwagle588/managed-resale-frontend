import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { API_ORIGIN } from "../../shared/config/api";
import SellerIntakeForm from "../components/SellerIntakeForm";
import {
  acceptSellerOffer,
  getSellerIntakes,
  rejectSellerOffer,
} from "../services/sellerApi";

const JOURNEY_STEPS = [
  {
    key: "draft",
    title: "Draft",
    body: "Prepare accurate product details and clear expectations.",
  },
  {
    key: "submitted",
    title: "Submitted",
    body: "Your intake has been created and is ready for review.",
  },
  {
    key: "under_review",
    title: "Under Review",
    body: "Our valuation team is assessing the details and photos.",
  },
  {
    key: "offer_sent",
    title: "Offer Sent",
    body: "A valuation has been prepared and is waiting for your response.",
  },
  {
    key: "decision",
    title: "Offer Accepted / Rejected",
    body: "Your offer decision determines whether the resale journey continues.",
  },
  {
    key: "pickup_pending",
    title: "Pickup / Drop-off Pending",
    body: "We coordinate handover after an accepted offer.",
  },
  {
    key: "product_received",
    title: "Product Received",
    body: "The product has been physically received by our team.",
  },
  {
    key: "otp_verified",
    title: "OTP Verified",
    body: "Handover confirmation and verification are being finalized.",
  },
  {
    key: "wallet_credited",
    title: "Wallet Credited",
    body: "Your seller earnings are moving into your wallet balance.",
  },
  {
    key: "closed",
    title: "Listed / Closed",
    body: "The seller-side journey is complete for this submission.",
  },
];

function getViewportMode() {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 880) return "mobile";
  if (window.innerWidth < 1260) return "tablet";
  return "desktop";
}

function formatCurrency(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString()}`;
}

function formatLabel(value, fallback = "Not available") {
  if (!value) {
    return fallback;
  }

  return value
    .toString()
    .replaceAll("-", " ")
    .replaceAll("_", " ")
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

  return `${API_ORIGIN}/${imagePath.replace(/^\/+/, "")}`;
}

function getSubmissionDateLabel(item) {
  const candidateDate = item?.created_at || item?.createdAt || item?.updated_at || item?.updatedAt;
  const parsedDate = candidateDate ? new Date(candidateDate) : null;

  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getStatusConfig(status) {
  const map = {
    submitted: {
      label: "Under Review",
      background: "rgba(249, 115, 22, 0.12)",
      borderColor: "rgba(249, 115, 22, 0.18)",
      color: "#C2410C",
    },
    offer_sent: {
      label: "Offer Sent",
      background: "rgba(99, 91, 255, 0.12)",
      borderColor: "rgba(99, 91, 255, 0.18)",
      color: "#4F46E5",
    },
    seller_accepted: {
      label: "Offer Accepted",
      background: "rgba(20, 184, 166, 0.12)",
      borderColor: "rgba(20, 184, 166, 0.18)",
      color: "#0F766E",
    },
    seller_rejected: {
      label: "Offer Rejected",
      background: "rgba(248, 113, 113, 0.12)",
      borderColor: "rgba(248, 113, 113, 0.18)",
      color: "#B91C1C",
    },
    product_received: {
      label: "Product Received",
      background: "rgba(59, 130, 246, 0.12)",
      borderColor: "rgba(59, 130, 246, 0.18)",
      color: "#2563EB",
    },
    product_verified: {
      label: "OTP Pending",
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
    deal_completed: {
      label: "Listed / Closed",
      background: "rgba(20, 184, 166, 0.12)",
      borderColor: "rgba(20, 184, 166, 0.18)",
      color: "#0F766E",
    },
  };

  return (
    map[status] || {
      label: formatLabel(status, "Submitted"),
      background: "rgba(148, 163, 184, 0.14)",
      borderColor: "rgba(148, 163, 184, 0.18)",
      color: "#475569",
    }
  );
}

function getJourneySummary(item) {
  if (!item) {
    return {
      currentStep: "draft",
      nextAction: "Complete the form and submit your product for valuation.",
      eta: "Submit to begin review",
      currentStatusLabel: "Draft",
      helperSteps: [
        "Submit accurate product details and a realistic expected price.",
        "Upload clear product photos after the intake is created.",
        "Wait for a fair valuation offer from the ManagedResale team.",
        "Accept or reject the offer once it is ready.",
      ],
      message:
        "Everything starts here. Once you submit a product, this panel will track the full resale journey without sending you to another page.",
      currentTone: "orange",
      isRejected: false,
    };
  }

  const status = item.status || "submitted";

  switch (status) {
    case "submitted":
      return {
        currentStep: "under_review",
        nextAction: "Wait for the valuation team response within 24 hours.",
        eta: "Target review window: 24 hours",
        currentStatusLabel: "Under Review",
        helperSteps: [
          "We review your details and uploaded product photos.",
          "Our team prepares a fair offer based on product condition and demand.",
          "You will be notified here when the offer is ready.",
          "Once an offer is sent, you can accept or reject it from this panel.",
        ],
        message:
          "Your submission is safely in review. No buyer listing is created until your offer is accepted and the managed resale workflow is completed.",
        currentTone: "orange",
        isRejected: false,
      };
    case "offer_sent":
      return {
        currentStep: "offer_sent",
        nextAction: "Review the valuation and respond to the offer from this page.",
        eta: "Waiting for your response",
        currentStatusLabel: "Offer Sent",
        helperSteps: [
          "Review the quoted offer and any notes from the valuation team.",
          "Accept the offer if you want to continue with managed resale.",
          "Reject the offer if it does not work for you.",
          "Accepted offers move into pickup or drop-off coordination.",
        ],
        message:
          "Your valuation is ready. This is the most important handoff point in the seller journey, and you can respond without leaving the dashboard.",
        currentTone: "indigo",
        isRejected: false,
      };
    case "seller_rejected":
      return {
        currentStep: "decision",
        nextAction: "Submit another product whenever you are ready.",
        eta: "Journey closed",
        currentStatusLabel: "Offer Rejected",
        helperSteps: [
          "This submission is now closed on the seller side.",
          "No buyer listing will be created for this product.",
          "You can create a new submission with different pricing expectations.",
          "Use clear photos and accurate condition details to improve the next valuation.",
        ],
        message:
          "You rejected the valuation offer, so this intake is now closed. When you are ready, you can submit another product from the form on the left.",
        currentTone: "rejected",
        isRejected: true,
      };
    case "seller_accepted":
      return {
        currentStep: "pickup_pending",
        nextAction: "Prepare for pickup or drop-off coordination from the ManagedResale team.",
        eta: "Handover coordination in progress",
        currentStatusLabel: "Offer Accepted",
        helperSteps: [
          "Our team begins the product handover coordination.",
          "The accepted amount is reflected in your pending wallet balance.",
          "Once the product is received, verification continues internally.",
          "Your funds become fully available after handover and verification steps are complete.",
        ],
        message:
          "Great progress. Your offer has been accepted and the submission is now moving into the managed handover workflow.",
        currentTone: "indigo",
        isRejected: false,
      };
    case "product_received":
      return {
        currentStep: "product_received",
        nextAction: "Wait for product verification and handover confirmation.",
        eta: "Verification in progress",
        currentStatusLabel: "Product Received",
        helperSteps: [
          "The product has been received by our operations team.",
          "We verify the item condition against the intake details.",
          "OTP and handover checks are completed before fund release.",
          "Once verified, your wallet credit moves closer to release.",
        ],
        message:
          "The product is now with our team. We are completing the internal verification and controlled handover checks before final credit release.",
        currentTone: "indigo",
        isRejected: false,
      };
    case "product_verified":
      return {
        currentStep: "otp_verified",
        nextAction: "Wait for the final handover confirmation and wallet release steps.",
        eta: "Final confirmation in progress",
        currentStatusLabel: "OTP Verification Pending",
        helperSteps: [
          "Product verification has passed successfully.",
          "The final OTP or handover confirmation is being completed.",
          "Once confirmed, the wallet credit release stage begins.",
          "The submission remains visible here until the journey is closed.",
        ],
        message:
          "Verification looks good. The last confirmation step is underway before the seller credit is released.",
        currentTone: "indigo",
        isRejected: false,
      };
    case "handover_confirmed":
      return {
        currentStep: "wallet_credited",
        nextAction: "Wait for wallet credit release to finish processing.",
        eta: "Wallet release in progress",
        currentStatusLabel: "OTP Verified",
        helperSteps: [
          "Handover has been confirmed successfully.",
          "The seller payout is being released to your wallet.",
          "Once credited, the submission moves into its final closed state.",
          "You can review the wallet summary below for payout awareness.",
        ],
        message:
          "Handover is complete and the last money movement is underway. Your wallet balance will update as soon as release is confirmed.",
        currentTone: "indigo",
        isRejected: false,
      };
    case "seller_wallet_credited":
      return {
        currentStep: "wallet_credited",
        nextAction: "Your credited balance is now reflected in the wallet and ready for withdrawal rules.",
        eta: "Credited",
        currentStatusLabel: "Wallet Credited",
        helperSteps: [
          "Your seller wallet credit has been processed.",
          "You can review available and pending balances in the wallet section below.",
          "This submission is nearly complete on the seller side.",
          "If additional listing closure updates are needed, they will continue to appear here.",
        ],
        message:
          "Your resale earnings have reached the seller wallet stage. This is the point where the financial side becomes visible and actionable.",
        currentTone: "green",
        isRejected: false,
      };
    case "deal_completed":
      return {
        currentStep: "closed",
        nextAction: "This seller journey is complete.",
        eta: "Closed",
        currentStatusLabel: "Listed / Closed",
        helperSteps: [
          "The managed resale process is complete for this submission.",
          "Buyer-side listing or closure has already been handled internally.",
          "Your wallet updates remain visible from the wallet section.",
          "You can start another submission anytime from the main form.",
        ],
        message:
          "This submission has completed the full seller-side workflow. You can start the next resale journey without leaving this dashboard.",
        currentTone: "green",
        isRejected: false,
      };
    default:
      return {
        currentStep: "submitted",
        nextAction: "Monitor the status here for the next update.",
        eta: "Next update pending",
        currentStatusLabel: formatLabel(status, "Submitted"),
        helperSteps: [
          "Your submission is active in the managed resale workflow.",
          "We will continue updating the status as it moves through review.",
          "Offers, handover, and payout milestones all appear on this page.",
          "You do not need to switch to a separate status experience.",
        ],
        message:
          "Your seller dashboard is the single place to follow the submission from intake to final closure.",
        currentTone: "indigo",
        isRejected: false,
      };
  }
}

function SellerPage() {
  const { activeMode, switchMode, user, walletBalance } = useAuth();
  const [viewportMode, setViewportMode] = useState(getViewportMode);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");
  const [selectedIntakeId, setSelectedIntakeId] = useState(null);
  const formSectionRef = useRef(null);
  const statusSectionRef = useRef(null);
  const submissionsSectionRef = useRef(null);

  const isMobile = viewportMode === "mobile";
  const isTablet = viewportMode === "tablet";
  const hasDesktopSplit = viewportMode === "desktop";

  const fetchIntakes = async (preferredIntakeId) => {
    try {
      setLoading(true);
      setError("");
      const res = await getSellerIntakes();
      const nextItems = res.data || [];
      setItems(nextItems);
      setSelectedIntakeId((currentId) => {
        if (preferredIntakeId && nextItems.some((item) => item.id === preferredIntakeId)) {
          return preferredIntakeId;
        }

        if (currentId && nextItems.some((item) => item.id === currentId)) {
          return currentId;
        }

        return nextItems[0]?.id ?? null;
      });
    } catch (err) {
      console.error(err);
      setError("Unable to load seller submissions right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeMode !== "seller") {
      switchMode("seller");
    }
  }, [activeMode, switchMode]);

  useEffect(() => {
    const handleResize = () => setViewportMode(getViewportMode());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchIntakes();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  const selectedIntake = useMemo(() => {
    if (!items.length) {
      return null;
    }

    return items.find((item) => item.id === selectedIntakeId) || items[0];
  }, [items, selectedIntakeId]);

  const currentJourney = useMemo(() => getJourneySummary(selectedIntake), [selectedIntake]);

  const stats = useMemo(() => {
    const activeStatuses = new Set([
      "submitted",
      "offer_sent",
      "seller_accepted",
      "product_received",
      "product_verified",
      "handover_confirmed",
      "seller_wallet_credited",
    ]);

    const activeSubmissions = items.filter((item) => activeStatuses.has(item.status)).length;
    const offersReceived = items.filter((item) => Number(item.offer_price || 0) > 0).length;
    const lastCreditedItem = items.find((item) =>
      ["seller_wallet_credited", "deal_completed"].includes(item.status),
    );

    return {
      activeSubmissions,
      offersReceived,
      completed: items.filter((item) => item.status === "deal_completed").length,
      lastCreditedAmount: Number(lastCreditedItem?.offer_price || 0),
    };
  }, [items]);

  const handleSelectIntake = (intakeId) => {
    setSelectedIntakeId(intakeId);
    statusSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDecision = async (intakeId, action) => {
    try {
      setProcessingId(intakeId);
      setError("");

      if (action === "accept") {
        await acceptSellerOffer(intakeId);
      } else {
        await rejectSellerOffer(intakeId);
      }

      await fetchIntakes(intakeId);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Unable to update seller decision.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div style={page}>
      <div style={shell}>
        <section style={heroCard}>
          <div style={heroCopy}>
            <div style={heroBadgeRow}>
              <span style={heroBadge}>Seller Workspace</span>
              <span style={heroInlineMeta}>ManagedResale seller mode is active</span>
            </div>

            <h1 style={heroTitle}>Sell Your Product</h1>
            <p style={heroText}>
              Submit your product for valuation, track review progress, and complete your resale journey from one place.
            </p>

            <div style={heroActionRow}>
              <button
                type="button"
                style={heroPrimaryButton}
                onClick={() => formSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                Submit New Product
              </button>
              <button
                type="button"
                style={heroSecondaryButton}
                onClick={() =>
                  submissionsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                View My Submissions
              </button>
              <Link to="/seller/wallet" style={heroGhostLink}>
                Wallet
              </Link>
            </div>
          </div>

          <div
            style={{
              ...heroMetrics,
              gridTemplateColumns: isMobile ? "1fr" : "repeat(3, minmax(0, 1fr))",
            }}
          >
            <HeroMetricCard
              label="Active submissions"
              value={stats.activeSubmissions}
              helper="Products currently moving through managed resale"
            />
            <HeroMetricCard
              label="Offers received"
              value={stats.offersReceived}
              helper="Valuation responses already prepared by our team"
            />
            <HeroMetricCard
              label="Wallet balance"
              value={formatCurrency(walletBalance?.available || 0)}
              helper="Available seller balance visible across the platform"
            />
          </div>
        </section>

        {error && <div style={errorBox}>{error}</div>}

        <section
          style={{
            ...mainGrid,
            gridTemplateColumns: hasDesktopSplit ? "minmax(0, 1.32fr) minmax(340px, 0.68fr)" : "1fr",
          }}
        >
          <div ref={formSectionRef} style={mainColumn}>
            <SellerIntakeForm
              onSubmitted={(intakeId) => {
                setSelectedIntakeId(intakeId);
                void fetchIntakes(intakeId);
              }}
            />
          </div>

          <aside
            ref={statusSectionRef}
            style={{
              ...sideColumn,
              position: hasDesktopSplit ? "sticky" : "static",
              top: hasDesktopSplit ? "104px" : "auto",
            }}
          >
            <section style={sideCard}>
              <div style={sideHeader}>
                <div>
                  <p style={sectionEyebrow}>Submission Progress</p>
                  <h2 style={sideTitle}>Current seller status</h2>
                </div>

                <button
                  type="button"
                  style={refreshButton}
                  onClick={() => void fetchIntakes(selectedIntake?.id)}
                  disabled={loading}
                >
                  {loading ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              {!selectedIntake ? (
                <div style={emptyStatusState}>
                  <p style={emptyStatusTitle}>No submissions yet.</p>
                  <p style={emptyStatusText}>
                    Start your first seller intake from the form on the left and this panel will immediately become your live progress tracker.
                  </p>
                </div>
              ) : (
                <>
                  <div style={currentSubmissionCard}>
                    <img
                      src={getImageUrl(selectedIntake.image?.image_path || null)}
                      alt={selectedIntake.product_name}
                      style={currentSubmissionImage}
                      onError={(event) => {
                        event.target.src =
                          "https://placehold.co/640x480/f8fafc/0f172a?text=ManagedResale";
                      }}
                    />

                    <div style={currentSubmissionCopy}>
                      <div style={currentSubmissionMetaRow}>
                        <span
                          style={{
                            ...statusBadge,
                            ...getStatusConfig(selectedIntake.status),
                          }}
                        >
                          {currentJourney.currentStatusLabel}
                        </span>
                        <span style={submissionIdPill}>ID #{selectedIntake.id}</span>
                      </div>

                      <h3 style={currentSubmissionTitle}>{selectedIntake.product_name}</h3>
                      <p style={currentSubmissionMeta}>
                        {selectedIntake.brand || "Brand not provided"} • {formatLabel(selectedIntake.category)} •{" "}
                        {formatLabel(selectedIntake.condition)}
                      </p>
                    </div>
                  </div>

                  <div
                    style={{
                      ...statusInfoGrid,
                      gridTemplateColumns: isTablet && !isMobile ? "repeat(2, minmax(0, 1fr))" : "1fr",
                    }}
                  >
                    <InfoMetric label="Submission ID" value={`#${selectedIntake.id}`} />
                    <InfoMetric label="Submitted date" value={getSubmissionDateLabel(selectedIntake)} />
                    <InfoMetric label="Expected valuation time" value={currentJourney.eta} />
                    <InfoMetric label="Next action" value={currentJourney.nextAction} />
                  </div>

                  <div style={summaryStrip}>
                    <SummaryPill label="Expected price" value={formatCurrency(selectedIntake.expected_price || 0)} />
                    <SummaryPill
                      label="Latest offer"
                      value={
                        Number(selectedIntake.offer_price || 0) > 0
                          ? formatCurrency(selectedIntake.offer_price)
                          : "Pending"
                      }
                    />
                  </div>

                  <div style={journeyList}>
                    {JOURNEY_STEPS.map((step) => (
                      <JourneyStep
                        key={step.key}
                        step={step}
                        journey={currentJourney}
                      />
                    ))}
                  </div>

                  {Number(selectedIntake.offer_price || 0) > 0 && (
                    <div style={offerCard}>
                      <div>
                        <p style={offerLabel}>Current offer</p>
                        <strong style={offerValue}>{formatCurrency(selectedIntake.offer_price)}</strong>
                      </div>
                      <p style={offerNote}>
                        {selectedIntake.pricing_note || "Offer prepared by the ManagedResale valuation team."}
                      </p>
                    </div>
                  )}

                  <div style={nextActionCard}>
                    <p style={nextActionLabel}>Current next action</p>
                    <p style={nextActionText}>{currentJourney.message}</p>
                  </div>

                  {selectedIntake.status === "offer_sent" && (
                    <div style={decisionActionRow}>
                      <button
                        type="button"
                        style={acceptButton}
                        onClick={() => void handleDecision(selectedIntake.id, "accept")}
                        disabled={processingId === selectedIntake.id}
                      >
                        {processingId === selectedIntake.id ? "Updating..." : "Accept Offer"}
                      </button>
                      <button
                        type="button"
                        style={rejectButton}
                        onClick={() => void handleDecision(selectedIntake.id, "reject")}
                        disabled={processingId === selectedIntake.id}
                      >
                        {processingId === selectedIntake.id ? "Updating..." : "Reject Offer"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>

            <section style={sideCard}>
              <p style={sectionEyebrow}>What Happens Next?</p>
              <h2 style={sideTitle}>Guided seller flow</h2>
              <div style={helperList}>
                {currentJourney.helperSteps.map((step) => (
                  <div key={step} style={helperRow}>
                    <span style={helperDot} />
                    <span style={helperText}>{step}</span>
                  </div>
                ))}
              </div>
            </section>

            <section style={sideCardSoft}>
              <p style={sectionEyebrow}>Seller Note</p>
              <h2 style={sideTitle}>Everything important stays on this page</h2>
              <p style={supportingText}>
                Submit a product, review the live status, check offer progress, and monitor payout readiness without switching to a separate seller status experience.
              </p>
            </section>
          </aside>
        </section>

        <section ref={submissionsSectionRef} style={sectionCard}>
          <div style={sectionHeader}>
            <div>
              <p style={sectionEyebrow}>My Submissions</p>
              <h2 style={sectionTitle}>Recent seller activity</h2>
              <p style={sectionText}>
                Review submitted products, latest offers, and current stages from one organized activity list.
              </p>
            </div>
            <span style={sectionCountPill}>{items.length} total submissions</span>
          </div>

          {loading ? (
            <div style={emptyState}>Loading seller submissions...</div>
          ) : items.length === 0 ? (
            <div style={emptyState}>
              No seller submissions found yet. Submit your first product to start the managed resale workflow.
            </div>
          ) : (
            <div style={submissionList}>
              {items.map((item) => {
                const isSelected = selectedIntake?.id === item.id;
                return (
                  <article
                    key={item.id}
                    style={{
                      ...submissionRow,
                      ...(isSelected ? submissionRowActive : null),
                      gridTemplateColumns: isMobile ? "1fr" : "84px minmax(0, 1.45fr) minmax(120px, 0.65fr) auto",
                    }}
                  >
                    <img
                      src={getImageUrl(item.image?.image_path || null)}
                      alt={item.product_name}
                      style={submissionImage}
                      onError={(event) => {
                        event.target.src =
                          "https://placehold.co/640x480/f8fafc/0f172a?text=ManagedResale";
                      }}
                    />

                    <div style={submissionMain}>
                      <div style={submissionMainTop}>
                        <h3 style={submissionTitle}>{item.product_name}</h3>
                        <span style={{ ...statusBadge, ...getStatusConfig(item.status) }}>
                          {getStatusConfig(item.status).label}
                        </span>
                      </div>
                      <p style={submissionMeta}>
                        {(item.brand || "Brand not provided")} • {formatLabel(item.category)} •{" "}
                        {formatLabel(item.condition)}
                      </p>
                      <p style={submissionMetaMuted}>
                        Submission ID #{item.id} • Submitted {getSubmissionDateLabel(item)}
                      </p>
                    </div>

                    <div style={submissionAside}>
                      <div style={submissionAsideBlock}>
                        <span style={submissionAsideLabel}>Offer amount</span>
                        <strong style={submissionAsideValue}>
                          {Number(item.offer_price || 0) > 0 ? formatCurrency(item.offer_price) : "Pending"}
                        </strong>
                      </div>
                      <div style={submissionAsideBlock}>
                        <span style={submissionAsideLabel}>Expected price</span>
                        <strong style={submissionAsideValue}>
                          {item.expected_price ? formatCurrency(item.expected_price) : "Not set"}
                        </strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      style={viewDetailsButton}
                      onClick={() => handleSelectIntake(item.id)}
                    >
                      View Details
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section
          style={{
            ...walletSection,
            gridTemplateColumns: isMobile ? "1fr" : "minmax(0, 1.05fr) minmax(300px, 0.95fr)",
          }}
        >
          <div style={walletHighlightCard}>
            <p style={walletEyebrow}>Earnings & Wallet</p>
            <h2 style={walletTitle}>Keep payout visibility close to the seller journey.</h2>
            <p style={walletText}>
              Track available balance, pending credit, and the latest credited amount without leaving the seller dashboard.
            </p>

            <div
              style={{
                ...walletMetricGrid,
                gridTemplateColumns: isMobile ? "1fr" : "repeat(3, minmax(0, 1fr))",
              }}
            >
              <WalletMetricCard label="Available balance" value={formatCurrency(walletBalance?.available || 0)} />
              <WalletMetricCard label="Pending credit" value={formatCurrency(walletBalance?.pending || 0)} />
              <WalletMetricCard
                label="Last credited amount"
                value={stats.lastCreditedAmount > 0 ? formatCurrency(stats.lastCreditedAmount) : "No credit yet"}
              />
            </div>
          </div>

          <div style={walletActionCard}>
            <p style={sectionEyebrow}>Wallet Actions</p>
            <h2 style={sideTitle}>Payout awareness</h2>
            <p style={supportingText}>
              Frozen or pending balance is released after handover and verification milestones are complete.
            </p>

            <div style={walletActionGrid}>
              <Link to="/seller/wallet" style={walletPrimaryAction}>
                Withdraw
              </Link>
              <Link to="/seller/wallet" style={walletSecondaryAction}>
                View Wallet
              </Link>
            </div>

            <div style={walletInfoStack}>
              <InfoMetric label="Seller account" value={user?.fullName || "ManagedResale Seller"} />
              <InfoMetric label="Email" value={user?.email || "Not available"} />
              <InfoMetric label="Completed journeys" value={String(stats.completed)} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function HeroMetricCard({ helper, label, value }) {
  return (
    <article style={heroMetricCard}>
      <span style={heroMetricLabel}>{label}</span>
      <strong style={heroMetricValue}>{value}</strong>
      <p style={heroMetricHelper}>{helper}</p>
    </article>
  );
}

function InfoMetric({ label, value }) {
  return (
    <div style={infoMetric}>
      <span style={infoMetricLabel}>{label}</span>
      <strong style={infoMetricValue}>{value}</strong>
    </div>
  );
}

function SummaryPill({ label, value }) {
  return (
    <div style={summaryPill}>
      <span style={summaryPillLabel}>{label}</span>
      <strong style={summaryPillValue}>{value}</strong>
    </div>
  );
}

function JourneyStep({ journey, step }) {
  const currentIndex = JOURNEY_STEPS.findIndex((item) => item.key === journey.currentStep);
  const stepIndex = JOURNEY_STEPS.findIndex((item) => item.key === step.key);

  let stepTone = stepIndex < currentIndex ? "completed" : stepIndex === currentIndex ? journey.currentTone : "upcoming";

  if (journey.isRejected && step.key === "decision") {
    stepTone = "rejected";
  }

  if (journey.isRejected && stepIndex > currentIndex) {
    stepTone = "upcoming";
  }

  const style = stepToneMap[stepTone] || stepToneMap.upcoming;

  return (
    <div style={journeyStep}>
      <span
        style={{
          ...journeyMarker,
          background: style.dotBackground,
          borderColor: style.dotBorder,
          boxShadow: style.dotShadow,
        }}
      />
      <div style={journeyContent}>
        <div style={journeyStepTop}>
          <strong style={{ ...journeyStepTitle, color: style.titleColor }}>{step.title}</strong>
          {stepIndex === currentIndex && (
            <span
              style={{
                ...journeyStatePill,
                background: style.pillBackground,
                color: style.pillColor,
              }}
            >
              Current
            </span>
          )}
          {stepTone === "completed" && <span style={journeyCompletedText}>Done</span>}
        </div>
        <p style={{ ...journeyStepText, color: style.bodyColor }}>{step.body}</p>
      </div>
    </div>
  );
}

function WalletMetricCard({ label, value }) {
  return (
    <div style={walletMetricCard}>
      <span style={walletMetricLabel}>{label}</span>
      <strong style={walletMetricValue}>{value}</strong>
    </div>
  );
}

const stepToneMap = {
  completed: {
    dotBackground: "#14B8A6",
    dotBorder: "rgba(20, 184, 166, 0.24)",
    dotShadow: "0 0 0 6px rgba(20, 184, 166, 0.12)",
    titleColor: "#0F766E",
    bodyColor: "#64748B",
    pillBackground: "rgba(20, 184, 166, 0.12)",
    pillColor: "#0F766E",
  },
  indigo: {
    dotBackground: "#635BFF",
    dotBorder: "rgba(99, 91, 255, 0.24)",
    dotShadow: "0 0 0 6px rgba(99, 91, 255, 0.12)",
    titleColor: "#312E81",
    bodyColor: "#475569",
    pillBackground: "rgba(99, 91, 255, 0.12)",
    pillColor: "#4F46E5",
  },
  orange: {
    dotBackground: "#F59E0B",
    dotBorder: "rgba(245, 158, 11, 0.24)",
    dotShadow: "0 0 0 6px rgba(245, 158, 11, 0.12)",
    titleColor: "#9A3412",
    bodyColor: "#475569",
    pillBackground: "rgba(245, 158, 11, 0.12)",
    pillColor: "#C2410C",
  },
  green: {
    dotBackground: "#14B8A6",
    dotBorder: "rgba(20, 184, 166, 0.24)",
    dotShadow: "0 0 0 6px rgba(20, 184, 166, 0.12)",
    titleColor: "#0F766E",
    bodyColor: "#475569",
    pillBackground: "rgba(20, 184, 166, 0.12)",
    pillColor: "#0F766E",
  },
  rejected: {
    dotBackground: "#EF4444",
    dotBorder: "rgba(239, 68, 68, 0.24)",
    dotShadow: "0 0 0 6px rgba(239, 68, 68, 0.12)",
    titleColor: "#B91C1C",
    bodyColor: "#64748B",
    pillBackground: "rgba(239, 68, 68, 0.12)",
    pillColor: "#B91C1C",
  },
  upcoming: {
    dotBackground: "#FFFFFF",
    dotBorder: "#CBD5E1",
    dotShadow: "none",
    titleColor: "#334155",
    bodyColor: "#94A3B8",
    pillBackground: "#F8FAFC",
    pillColor: "#64748B",
  },
};

const page = {
  minHeight: "100vh",
  background: "#F6F3EE",
  padding: "32px 0 64px",
};

const shell = {
  width: "min(1480px, calc(100% - 40px))",
  margin: "0 auto",
  display: "grid",
  gap: "24px",
};

const heroCard = {
  display: "flex",
  justifyContent: "space-between",
  gap: "24px",
  alignItems: "stretch",
  flexWrap: "wrap",
  padding: "32px",
  borderRadius: "32px",
  background: "linear-gradient(135deg, #081225 0%, #132345 54%, #1F335F 100%)",
  boxShadow: "0 28px 58px rgba(8, 18, 37, 0.18)",
};

const heroCopy = {
  flex: "1 1 620px",
  minWidth: 0,
  display: "grid",
  gap: "18px",
  alignContent: "start",
};

const heroBadgeRow = {
  display: "flex",
  gap: "12px",
  alignItems: "center",
  flexWrap: "wrap",
};

const heroBadge = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "32px",
  padding: "0 12px",
  borderRadius: "999px",
  background: "rgba(99, 91, 255, 0.16)",
  color: "#D9D6FF",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const heroInlineMeta = {
  color: "#9FB2D2",
  fontSize: "12px",
};

const heroTitle = {
  margin: 0,
  color: "#FFFFFF",
  fontSize: "26px",
  lineHeight: 1.12,
  letterSpacing: "-0.03em",
  fontWeight: 800,
};

const heroText = {
  margin: 0,
  color: "#CBD5E1",
  fontSize: "13px",
  lineHeight: 1.5,
  maxWidth: "740px",
};

const heroActionRow = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  marginTop: "4px",
};

const heroButtonBase = {
  minHeight: "40px",
  padding: "0 18px",
  borderRadius: "999px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  textDecoration: "none",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
};

const heroPrimaryButton = {
  ...heroButtonBase,
  border: "none",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  boxShadow: "0 18px 30px rgba(99, 91, 255, 0.22)",
};

const heroSecondaryButton = {
  ...heroButtonBase,
  border: "1px solid rgba(255, 255, 255, 0.14)",
  background: "rgba(255, 255, 255, 0.08)",
  color: "#FFFFFF",
};

const heroGhostLink = {
  ...heroButtonBase,
  border: "1px solid rgba(255, 255, 255, 0.08)",
  background: "#FFFFFF",
  color: "#0F172A",
};

const heroMetrics = {
  flex: "0 1 430px",
  minWidth: "320px",
  display: "grid",
  gap: "12px",
  alignContent: "start",
};

const heroMetricCard = {
  padding: "18px",
  borderRadius: "22px",
  background: "rgba(255, 255, 255, 0.08)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  backdropFilter: "blur(10px)",
  display: "grid",
  gap: "6px",
};

const heroMetricLabel = {
  color: "#AFC5E8",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const heroMetricValue = {
  color: "#FFFFFF",
  fontSize: "24px",
  fontWeight: 900,
  letterSpacing: "-0.04em",
};

const heroMetricHelper = {
  margin: 0,
  color: "#CBD5E1",
  fontSize: "12px",
  lineHeight: 1.45,
};

const errorBox = {
  padding: "16px 18px",
  borderRadius: "20px",
  background: "rgba(248, 113, 113, 0.12)",
  border: "1px solid rgba(248, 113, 113, 0.16)",
  color: "#B91C1C",
  fontWeight: 700,
};

const mainGrid = {
  display: "grid",
  gap: "24px",
  alignItems: "start",
};

const mainColumn = {
  minWidth: 0,
};

const sideColumn = {
  minWidth: 0,
  display: "grid",
  gap: "18px",
  alignSelf: "start",
};

const sideCard = {
  borderRadius: "28px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "24px",
  display: "grid",
  gap: "18px",
};

const sideCardSoft = {
  borderRadius: "28px",
  background: "linear-gradient(135deg, #FFFFFF 0%, #F8FAFF 100%)",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "24px",
  display: "grid",
  gap: "12px",
};

const sideHeader = {
  display: "flex",
  justifyContent: "space-between",
  gap: "14px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const sectionEyebrow = {
  margin: 0,
  color: "#635BFF",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const sideTitle = {
  margin: "10px 0 0",
  color: "#0F172A",
  fontSize: "16px",
  lineHeight: 1.12,
  letterSpacing: "-0.02em",
  fontWeight: 800,
};

const refreshButton = {
  minHeight: "40px",
  padding: "0 14px",
  borderRadius: "999px",
  border: "1px solid #E2E8F0",
  background: "#F8FAFC",
  color: "#0F172A",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
};

const emptyStatusState = {
  minHeight: "220px",
  borderRadius: "22px",
  background: "#FBFCFE",
  border: "1px dashed #D8E1EE",
  padding: "22px",
  display: "grid",
  alignContent: "center",
  gap: "8px",
};

const emptyStatusTitle = {
  margin: 0,
  color: "#0F172A",
  fontSize: "14px",
  fontWeight: 800,
};

const emptyStatusText = {
  margin: 0,
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.45,
};

const currentSubmissionCard = {
  display: "grid",
  gridTemplateColumns: "96px minmax(0, 1fr)",
  gap: "16px",
  alignItems: "center",
  padding: "16px",
  borderRadius: "22px",
  background: "#FBFCFE",
  border: "1px solid #EDF2F7",
};

const currentSubmissionImage = {
  width: "96px",
  height: "96px",
  borderRadius: "20px",
  objectFit: "cover",
  background: "#F8FAFC",
};

const currentSubmissionCopy = {
  minWidth: 0,
  display: "grid",
  gap: "10px",
};

const currentSubmissionMetaRow = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  alignItems: "center",
};

const statusBadge = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "32px",
  padding: "0 12px",
  borderRadius: "999px",
  border: "1px solid",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
};

const submissionIdPill = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "32px",
  padding: "0 12px",
  borderRadius: "999px",
  background: "#F8FAFC",
  color: "#334155",
  border: "1px solid #E2E8F0",
  fontSize: "10px",
  fontWeight: 800,
};

const currentSubmissionTitle = {
  margin: 0,
  color: "#0F172A",
  fontSize: "14px",
  fontWeight: 800,
  lineHeight: 1.2,
  overflowWrap: "anywhere",
};

const currentSubmissionMeta = {
  margin: 0,
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.45,
};

const statusInfoGrid = {
  display: "grid",
  gap: "12px",
};

const infoMetric = {
  borderRadius: "18px",
  background: "#FBFCFE",
  border: "1px solid #EDF2F7",
  padding: "14px",
  display: "grid",
  gap: "6px",
};

const infoMetricLabel = {
  color: "#64748B",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const infoMetricValue = {
  color: "#0F172A",
  fontSize: "12px",
  fontWeight: 800,
  lineHeight: 1.45,
  overflowWrap: "anywhere",
};

const summaryStrip = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "10px",
};

const summaryPill = {
  borderRadius: "18px",
  background: "#F8FAFC",
  border: "1px solid #E2E8F0",
  padding: "12px 14px",
  display: "grid",
  gap: "4px",
};

const summaryPillLabel = {
  color: "#64748B",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const summaryPillValue = {
  color: "#0F172A",
  fontSize: "12px",
  fontWeight: 800,
};

const journeyList = {
  display: "grid",
  gap: "14px",
};

const journeyStep = {
  display: "grid",
  gridTemplateColumns: "18px minmax(0, 1fr)",
  gap: "12px",
  alignItems: "start",
};

const journeyMarker = {
  width: "14px",
  height: "14px",
  borderRadius: "999px",
  border: "2px solid",
  marginTop: "4px",
};

const journeyContent = {
  display: "grid",
  gap: "6px",
};

const journeyStepTop = {
  display: "flex",
  gap: "8px",
  alignItems: "center",
  flexWrap: "wrap",
};

const journeyStepTitle = {
  fontSize: "14px",
  fontWeight: 800,
};

const journeyStepText = {
  margin: 0,
  fontSize: "12px",
  lineHeight: 1.45,
};

const journeyStatePill = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "24px",
  padding: "0 8px",
  borderRadius: "999px",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
};

const journeyCompletedText = {
  color: "#0F766E",
  fontSize: "10px",
  fontWeight: 900,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
};

const offerCard = {
  borderRadius: "22px",
  background: "linear-gradient(135deg, #F8FAFF 0%, #EEF2FF 100%)",
  border: "1px solid #E2E8F0",
  padding: "18px",
  display: "grid",
  gap: "10px",
};

const offerLabel = {
  margin: 0,
  color: "#64748B",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const offerValue = {
  color: "#0F172A",
  fontSize: "16px",
  fontWeight: 800,
  letterSpacing: "-0.01em",
};

const offerNote = {
  margin: 0,
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.45,
};

const nextActionCard = {
  borderRadius: "20px",
  background: "#FBFCFE",
  border: "1px solid #EDF2F7",
  padding: "16px",
  display: "grid",
  gap: "8px",
};

const nextActionLabel = {
  margin: 0,
  color: "#64748B",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const nextActionText = {
  margin: 0,
  color: "#0F172A",
  fontSize: "12px",
  lineHeight: 1.45,
};

const decisionActionRow = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "12px",
};

const actionButton = {
  minHeight: "40px",
  borderRadius: "999px",
  padding: "0 16px",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
};

const acceptButton = {
  ...actionButton,
  border: "none",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  boxShadow: "0 16px 28px rgba(99, 91, 255, 0.18)",
};

const rejectButton = {
  ...actionButton,
  border: "1px solid rgba(248, 113, 113, 0.22)",
  background: "rgba(248, 113, 113, 0.08)",
  color: "#B91C1C",
};

const helperList = {
  display: "grid",
  gap: "12px",
};

const helperRow = {
  display: "grid",
  gridTemplateColumns: "12px minmax(0, 1fr)",
  gap: "10px",
  alignItems: "start",
};

const helperDot = {
  width: "10px",
  height: "10px",
  borderRadius: "999px",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  marginTop: "6px",
};

const helperText = {
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.45,
};

const supportingText = {
  margin: 0,
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.45,
};

const sectionCard = {
  borderRadius: "30px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "28px",
  display: "grid",
  gap: "22px",
};

const sectionHeader = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const sectionTitle = {
  margin: "10px 0 8px",
  color: "#0F172A",
  fontSize: "16px",
  lineHeight: 1.12,
  letterSpacing: "-0.02em",
  fontWeight: 800,
};

const sectionText = {
  margin: 0,
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.45,
  maxWidth: "720px",
};

const sectionCountPill = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "36px",
  padding: "0 14px",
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
  minHeight: "220px",
  borderRadius: "24px",
  background: "#FBFCFE",
  border: "1px dashed #D8E1EE",
  display: "grid",
  placeItems: "center",
  padding: "24px",
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.45,
  textAlign: "center",
};

const submissionList = {
  display: "grid",
  gap: "14px",
};

const submissionRow = {
  display: "grid",
  gap: "16px",
  alignItems: "center",
  padding: "18px",
  borderRadius: "24px",
  background: "#FBFCFE",
  border: "1px solid #EDF2F7",
};

const submissionRowActive = {
  borderColor: "#C7D2FE",
  boxShadow: "0 0 0 1px rgba(99, 91, 255, 0.14)",
  background: "#F8FAFF",
};

const submissionImage = {
  width: "84px",
  height: "84px",
  borderRadius: "18px",
  objectFit: "cover",
  background: "#F8FAFC",
};

const submissionMain = {
  minWidth: 0,
  display: "grid",
  gap: "6px",
};

const submissionMainTop = {
  display: "flex",
  gap: "10px",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap",
};

const submissionTitle = {
  margin: 0,
  color: "#0F172A",
  fontSize: "14px",
  fontWeight: 800,
  lineHeight: 1.3,
  overflowWrap: "anywhere",
};

const submissionMeta = {
  margin: 0,
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.45,
};

const submissionMetaMuted = {
  margin: 0,
  color: "#94A3B8",
  fontSize: "11.5px",
};

const submissionAside = {
  display: "grid",
  gap: "10px",
};

const submissionAsideBlock = {
  display: "grid",
  gap: "4px",
};

const submissionAsideLabel = {
  color: "#64748B",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const submissionAsideValue = {
  color: "#0F172A",
  fontSize: "12px",
  fontWeight: 800,
};

const viewDetailsButton = {
  minHeight: "40px",
  padding: "0 14px",
  borderRadius: "999px",
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  color: "#4F46E5",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
};

const walletSection = {
  display: "grid",
  gap: "24px",
  alignItems: "stretch",
};

const walletHighlightCard = {
  borderRadius: "32px",
  padding: "28px",
  background: "linear-gradient(135deg, #081225 0%, #132345 54%, #1F335F 100%)",
  color: "#FFFFFF",
  boxShadow: "0 24px 52px rgba(8, 18, 37, 0.16)",
  display: "grid",
  gap: "18px",
};

const walletEyebrow = {
  margin: 0,
  color: "#A5B4FC",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const walletTitle = {
  margin: 0,
  fontSize: "16px",
  lineHeight: 1.12,
  letterSpacing: "-0.02em",
  fontWeight: 800,
};

const walletText = {
  margin: 0,
  color: "#CBD5E1",
  fontSize: "12px",
  lineHeight: 1.45,
  maxWidth: "760px",
};

const walletMetricGrid = {
  display: "grid",
  gap: "12px",
};

const walletMetricCard = {
  padding: "18px",
  borderRadius: "22px",
  background: "rgba(255, 255, 255, 0.08)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  display: "grid",
  gap: "6px",
};

const walletMetricLabel = {
  color: "#AFC5E8",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const walletMetricValue = {
  color: "#FFFFFF",
  fontSize: "14px",
  fontWeight: 800,
  lineHeight: 1.35,
};

const walletActionCard = {
  borderRadius: "30px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "28px",
  display: "grid",
  gap: "18px",
};

const walletActionGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "12px",
};

const walletPrimaryAction = {
  ...heroButtonBase,
  minHeight: "40px",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  boxShadow: "0 16px 28px rgba(99, 91, 255, 0.18)",
};

const walletSecondaryAction = {
  ...heroButtonBase,
  minHeight: "40px",
  background: "#F8FAFC",
  color: "#0F172A",
  border: "1px solid #E2E8F0",
};

const walletInfoStack = {
  display: "grid",
  gap: "12px",
};

export default SellerPage;
