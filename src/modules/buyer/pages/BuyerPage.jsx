import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { BRAND } from "../../shared/brand";
import { MARKETPLACE_CATEGORIES } from "../../shared/constants/marketplaceCategories";
import { resolveStorageUrl } from "../../shared/config/api";
import { getListingDisplayName } from "../../shared/utils/listingDisplay";
import ProductCard from "../components/ProductCard";
import { useBuyerAccount } from "../context/BuyerAccountContext";
import { getListings } from "../services/buyerApi";

const COLORS = {
  header: "#081225",
  background: "#F5F7FB",
  card: "#FFFFFF",
  primary: "#635BFF",
  secondary: "#3B82F6",
  success: "#14B8A6",
  heading: "#0F172A",
  body: "#475569",
  border: "#E6EAF2",
  muted: "#94A3B8",
  surface: "#EEF2FF",
  deepSurface: "#E8F0FF",
};

const SORT_OPTIONS = [
  { value: "featured", label: "Featured first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "title_asc", label: "Name: A to Z" },
];

const INITIAL_VISIBLE_FILTER_CATEGORIES = 8;

function getViewportMode() {
  if (typeof window === "undefined") return "wide";
  if (window.innerWidth < 760) return "mobile";
  if (window.innerWidth < 1180) return "tablet";
  if (window.innerWidth < 1400) return "desktop";
  return "wide";
}

function formatLabel(value) {
  if (!value) return "Not specified";

  return value
    .toString()
    .replaceAll("-", " ")
    .replaceAll("_", " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getPriceValue(product) {
  return Number(product.listing_price || product.buy_price || 0);
}

function getListingRecencyValue(product) {
  const candidateTimestamp =
    product?.created_at || product?.createdAt || product?.updated_at || product?.updatedAt;
  const parsedTimestamp = candidateTimestamp ? new Date(candidateTimestamp).getTime() : Number.NaN;

  if (!Number.isNaN(parsedTimestamp)) {
    return parsedTimestamp;
  }

  const numericId = Number(product?.id);
  return Number.isFinite(numericId) ? numericId : 0;
}

function formatCurrency(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString()}`;
}

function BuyerPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, isInCart, isSaved, setCheckoutItem, toggleSavedItem } = useBuyerAccount();
  const [viewportMode, setViewportMode] = useState(getViewportMode);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [heroSearch, setHeroSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedCondition, setSelectedCondition] = useState("all");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [priceCap, setPriceCap] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [toast, setToast] = useState(null);

  const isMobile = viewportMode === "mobile";
  const isTablet = viewportMode === "tablet";
  const hasSidebarLayout = viewportMode === "desktop" || viewportMode === "wide";
  const showFilterToggle = !hasSidebarLayout;

  useEffect(() => {
    let cancelled = false;

    async function loadListings() {
      try {
        const res = await getListings();

        if (cancelled) {
          return;
        }

        const data = Array.isArray(res) ? res : res.data;
        setListings(data || []);
        setError(null);
      } catch (err) {
        if (cancelled) {
          return;
        }

        console.error("Failed to fetch listings:", err);
        setError("Unable to load featured deals right now. Please refresh.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadListings();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handleResize = () => setViewportMode(getViewportMode());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const categories = useMemo(() => {
    const liveCategories = [...new Set(listings.map((item) => item.category).filter(Boolean))];
    const remainingCategories = MARKETPLACE_CATEGORIES.filter(
      (category) => !liveCategories.includes(category),
    );

    return [...liveCategories, ...remainingCategories];
  }, [listings]);

  const brands = useMemo(() => {
    return [...new Set(listings.map((item) => item.brand).filter(Boolean))].sort((left, right) =>
      left.localeCompare(right),
    );
  }, [listings]);

  const conditions = useMemo(() => {
    return [...new Set(listings.map((item) => item.condition).filter(Boolean))];
  }, [listings]);

  const priceBounds = useMemo(() => {
    const prices = listings.map(getPriceValue).filter((price) => price > 0);

    if (!prices.length) {
      return { min: 0, max: 0 };
    }

    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
    };
  }, [listings]);

  const activePriceCap =
    priceBounds.max > 0 ? Math.min(priceCap ?? priceBounds.max, priceBounds.max) : 0;

  const heroShowcaseListings = useMemo(() => {
    return [...listings]
      .sort((left, right) => getListingRecencyValue(right) - getListingRecencyValue(left))
      .slice(0, 5);
  }, [listings]);

  const activeHeroSlideIndex = heroShowcaseListings.length
    ? heroSlideIndex % heroShowcaseListings.length
    : 0;

  const heroPreviewProducts = useMemo(() => {
    if (heroShowcaseListings.length <= 1) {
      return [];
    }

    const previewCount = Math.min(heroShowcaseListings.length - 1, isMobile ? 2 : 3);

    return Array.from({ length: previewCount }, (_, offset) => {
      const index = (activeHeroSlideIndex + offset + 1) % heroShowcaseListings.length;
      return {
        index,
        product: heroShowcaseListings[index],
      };
    });
  }, [activeHeroSlideIndex, heroShowcaseListings, isMobile]);

  useEffect(() => {
    if (heroShowcaseListings.length <= 1) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setHeroSlideIndex((currentIndex) => (currentIndex + 1) % heroShowcaseListings.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [heroShowcaseListings.length]);

  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const nextListings = listings.filter((item) => {
      const matchesSearch =
        !query ||
        item.title?.toLowerCase().includes(query) ||
        item.product_name?.toLowerCase().includes(query) ||
        item.brand?.toLowerCase().includes(query) ||
        item.category?.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "all" ||
        item.category?.toLowerCase() === selectedCategory.toLowerCase();

      const matchesCondition =
        selectedCondition === "all" ||
        item.condition?.toLowerCase() === selectedCondition.toLowerCase();

      const matchesBrand =
        selectedBrand === "all" || item.brand?.toLowerCase() === selectedBrand.toLowerCase();

      const price = getPriceValue(item);
      const matchesPrice = priceBounds.max === 0 || price <= activePriceCap;

      return matchesSearch && matchesCategory && matchesCondition && matchesBrand && matchesPrice;
    });

    const sortedListings = [...nextListings];

    switch (sortBy) {
      case "price_asc":
        sortedListings.sort((left, right) => getPriceValue(left) - getPriceValue(right));
        break;
      case "price_desc":
        sortedListings.sort((left, right) => getPriceValue(right) - getPriceValue(left));
        break;
      case "title_asc":
        sortedListings.sort((left, right) =>
          getListingDisplayName(left).localeCompare(getListingDisplayName(right)),
        );
        break;
      default:
        break;
    }

    return sortedListings;
  }, [
    activePriceCap,
    listings,
    priceBounds.max,
    searchQuery,
    selectedBrand,
    selectedCategory,
    selectedCondition,
    sortBy,
  ]);

  const appliedFilterLabels = useMemo(() => {
    const items = [];

    if (searchQuery.trim()) {
      items.push(`Search: ${searchQuery.trim()}`);
    }

    if (selectedCategory !== "all") {
      items.push(`Category: ${selectedCategory}`);
    }

    if (selectedCondition !== "all") {
      items.push(`Condition: ${formatLabel(selectedCondition)}`);
    }

    if (selectedBrand !== "all") {
      items.push(`Brand: ${selectedBrand}`);
    }

    if (priceBounds.max > 0 && activePriceCap < priceBounds.max) {
      items.push(`Up to ${formatCurrency(activePriceCap)}`);
    }

    return items;
  }, [
    activePriceCap,
    priceBounds.max,
    searchQuery,
    selectedBrand,
    selectedCategory,
    selectedCondition,
  ]);

  const getImageUrl = (imagePath) => {
    if (!imagePath) return "https://placehold.co/800x600/f8fafc/0f172a?text=ManagedResale";
    if (imagePath.startsWith("http")) return imagePath;
    return resolveStorageUrl(imagePath);
  };

  const handleHeroSearch = (event) => {
    event.preventDefault();
    setSearchQuery(heroSearch);
    document.getElementById("featured-deals")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const addToWishlist = (product) => {
    const alreadySaved = isSaved(product.id);
    toggleSavedItem(product);
    const productName = getListingDisplayName(product);
    showToast(alreadySaved ? `${productName} removed from saved items` : `${productName} saved`);
  };

  const handleAddToCart = (product) => {
    if (!user || user.role === "admin") {
      navigate("/login", {
        state: {
          from: "/cart",
          requiredRole: "buyer",
          reason: "Please login with your marketplace account to add products to cart.",
        },
      });
      return;
    }

    if (isInCart(product.id)) {
      navigate("/cart");
      return;
    }

    addToCart(product);
    showToast(`${getListingDisplayName(product)} added to your cart`);
  };

  const handlePrimaryAction = (product) => {
    setCheckoutItem(product);

    if (!user || user.role !== "buyer") {
      navigate("/login", {
        state: {
          from: "/checkout",
          requiredRole: "buyer",
          reason: "Please login as a buyer to continue to checkout.",
        },
      });
      return;
    }

    navigate("/checkout");
  };

  const handleViewProduct = (product) => {
    navigate(`/products/${product.id}`, {
      state: {
        product,
      },
    });
  };

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  };

  const handleResetFilters = () => {
    setSelectedCategory("all");
    setSelectedCondition("all");
    setSelectedBrand("all");
    setSortBy("featured");
    setSearchQuery("");
    setHeroSearch("");
    setPriceCap(null);
    setFiltersOpen(false);
  };

  const goToHeroSlide = (index) => {
    setHeroSlideIndex(index);
  };

  const goToPreviousHeroSlide = () => {
    if (!heroShowcaseListings.length) {
      return;
    }

    setHeroSlideIndex((currentIndex) => {
      const nextIndex = currentIndex - 1;
      return nextIndex < 0 ? heroShowcaseListings.length - 1 : nextIndex;
    });
  };

  const goToNextHeroSlide = () => {
    if (!heroShowcaseListings.length) {
      return;
    }

    setHeroSlideIndex((currentIndex) => (currentIndex + 1) % heroShowcaseListings.length);
  };

  return (
    <div className="marketplace-page">
      <section style={heroSection}>
        <div style={heroContainer}>
          <div
            style={{
              ...heroPanel,
              padding: isMobile ? "22px" : isTablet ? "26px" : "28px",
            }}
          >
            <form
              style={{
                ...heroSearchRow,
                gridTemplateColumns: isMobile ? "1fr" : "minmax(0, 1fr) auto",
              }}
              onSubmit={handleHeroSearch}
            >
              <div style={heroSearchInputWrap}>
                <SearchGlyph />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(event) => setHeroSearch(event.target.value)}
                  placeholder="Search by product, brand, or category..."
                  style={heroSearchInput}
                />
              </div>
              <button type="submit" style={heroSearchButton}>
                Search
              </button>
            </form>

            <div
              style={{
                ...heroBody,
                gridTemplateColumns: hasSidebarLayout ? "minmax(0, 0.8fr) minmax(560px, 1.2fr)" : "1fr",
              }}
            >
              <div style={heroCopy}>
                <span style={heroBadge}>SELL SMART. BUY TRUSTED.</span>
                <h1 style={heroTitle}>Buy inspected products with confidence.</h1>
                <p style={heroText}>
                  Browse verified pre-owned products that have already passed internal review, pricing checks,
                  and managed listing approval before they reach the marketplace.
                </p>

                <div style={heroMetaRow}>
                  <InfoChip
                    title="Verified pre-owned"
                    value={`${filteredListings.length || listings.length} ready to browse`}
                  />
                  <InfoChip title="Trusted process" value="Team-reviewed before listing" />
                  <InfoChip title="Managed resale" value={BRAND.tagline} />
                </div>
              </div>

              <HeroProductShowcase
                activeIndex={activeHeroSlideIndex}
                getImageUrl={getImageUrl}
                isMobile={isMobile}
                isTablet={isTablet}
                items={heroShowcaseListings}
                loading={loading}
                onNext={goToNextHeroSlide}
                onPrevious={goToPreviousHeroSlide}
                onSelect={goToHeroSlide}
                onViewProduct={handleViewProduct}
                previewItems={heroPreviewProducts}
                totalLiveListings={listings.length}
              />
            </div>
          </div>
        </div>
      </section>

      <main className="marketplace-container">
        <div className="marketplace-layout">
          {hasSidebarLayout && (
            <FilterPanel
              appliedFilterCount={appliedFilterLabels.length}
              brands={brands}
              categories={categories}
              conditions={conditions}
              loading={loading}
              onClear={handleResetFilters}
              priceBounds={priceBounds}
              priceCap={activePriceCap}
              selectedBrand={selectedBrand}
              selectedCategory={selectedCategory}
              selectedCondition={selectedCondition}
              setPriceCap={setPriceCap}
              setSelectedBrand={setSelectedBrand}
              setSelectedCategory={setSelectedCategory}
              setSelectedCondition={setSelectedCondition}
            />
          )}

          <div className="marketplace-content">
            {!hasSidebarLayout && (
              <div style={mobileActionRow}>
                <button type="button" style={filterToggleButton} onClick={() => setFiltersOpen((open) => !open)}>
                  {filtersOpen ? "Hide Filters" : "Show Filters"}
                  {appliedFilterLabels.length > 0 ? ` (${appliedFilterLabels.length})` : ""}
                </button>
              </div>
            )}

            {showFilterToggle && filtersOpen && (
              <FilterPanel
                appliedFilterCount={appliedFilterLabels.length}
                brands={brands}
                categories={categories}
                conditions={conditions}
                loading={loading}
                onClear={handleResetFilters}
                priceBounds={priceBounds}
                priceCap={activePriceCap}
                selectedBrand={selectedBrand}
                selectedCategory={selectedCategory}
                selectedCondition={selectedCondition}
                setPriceCap={setPriceCap}
                setSelectedBrand={setSelectedBrand}
                setSelectedCategory={setSelectedCategory}
                setSelectedCondition={setSelectedCondition}
              />
            )}

            <section id="featured-deals" className="featured-deals-card">
              <div className="featured-deals-header">
                <div className="header-left">
                  <p className="section-eyebrow">Marketplace</p>
                  <h2 className="section-title">Featured Deals</h2>
                  <p className="section-subtitle">
                    {selectedCategory === "all"
                      ? `${filteredListings.length} verified resale products available`
                      : `${filteredListings.length} verified products in ${selectedCategory}`}
                  </p>
                </div>

                <div className="header-right">
                  <span className="result-badge">{filteredListings.length} results</span>
                  <div className="sort-box">
                    <label className="sort-label">Sort by</label>
                    <select
                      className="sort-select"
                      value={sortBy}
                      onChange={(event) => setSortBy(event.target.value)}
                    >
                      {SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {appliedFilterLabels.length > 0 && (
                <div style={activeFiltersRow}>
                  {appliedFilterLabels.map((label) => (
                    <span key={label} style={activeFilterPill}>
                      {label}
                    </span>
                  ))}
                  <button type="button" style={clearInlineButton} onClick={handleResetFilters}>
                    Clear all
                  </button>
                </div>
              )}

              {loading && <div style={emptyState}>Loading featured deals...</div>}
              {error && <div style={emptyState}>{error}</div>}
              {!loading && !error && filteredListings.length === 0 && (
                <div style={emptyState}>
                  No approved products available yet.
                  <br />
                  Products will appear here after valuation, seller acceptance, and deal completion.
                </div>
              )}

              {!loading && !error && filteredListings.length > 0 && (
                <div className="product-grid">
                  {filteredListings.map((item) => (
                    <ProductCard
                      key={item.id}
                      getImageUrl={getImageUrl}
                      inCart={isInCart(item.id)}
                      onAddToCart={handleAddToCart}
                      onCardClick={handleViewProduct}
                      onPrimaryAction={handlePrimaryAction}
                      onSaveToggle={addToWishlist}
                      product={item}
                      saved={isSaved(item.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {toast && <div style={toastNotice}>{toast}</div>}
    </div>
  );
}

function FilterPanel({
  appliedFilterCount,
  brands,
  categories,
  conditions,
  loading,
  onClear,
  priceBounds,
  priceCap,
  selectedBrand,
  selectedCategory,
  selectedCondition,
  setPriceCap,
  setSelectedBrand,
  setSelectedCategory,
  setSelectedCondition,
}) {
  const [showAllCategories, setShowAllCategories] = useState(false);
  const shouldKeepExpanded =
    selectedCategory !== "all" &&
    !categories.slice(0, INITIAL_VISIBLE_FILTER_CATEGORIES).includes(selectedCategory);
  const visibleCategories =
    showAllCategories || shouldKeepExpanded
      ? categories
      : categories.slice(0, INITIAL_VISIBLE_FILTER_CATEGORIES);
  const hasHiddenCategories = categories.length > INITIAL_VISIBLE_FILTER_CATEGORIES;

  return (
    <aside className="sidebar-filters">
      <p className="sidebar-label">FILTERS</p>
      <div className="sidebar-title-row">
        <h3 className="sidebar-title">Refine inventory</h3>
        <button type="button" className="sidebar-reset" onClick={onClear}>
          Reset
        </button>
      </div>

      <p className="sidebar-desc">
        {loading
          ? "Loading inventory filters..."
          : `${appliedFilterCount} active filter${appliedFilterCount === 1 ? "" : "s"} on verified marketplace products.`}
      </p>

      <FilterSection title="Categories">
        <div className="category-group">
          <button
            type="button"
            className={`category-pill ${selectedCategory === "all" ? "active" : ""}`}
            onClick={() => setSelectedCategory("all")}
          >
            All categories
          </button>
          {visibleCategories.map((category) => (
            <button
              key={category}
              type="button"
              className={`category-pill ${selectedCategory === category ? "active" : ""}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        {hasHiddenCategories && (
          <button
            type="button"
            className="filter-show-more"
            onClick={() => setShowAllCategories((current) => !current)}
          >
            {showAllCategories || shouldKeepExpanded ? "Show less" : "Show more"}
          </button>
        )}
      </FilterSection>

      <FilterSection title="Price range">
        {priceBounds.max > 0 ? (
          <>
            <div style={rangeMetaRow}>
              <span style={rangeLabel}>Max price</span>
              <strong style={rangeValue}>{formatCurrency(priceCap)}</strong>
            </div>
            <input
              type="range"
              min={priceBounds.min}
              max={priceBounds.max}
              step={priceBounds.max > 100000 ? 5000 : 1000}
              value={priceCap ?? priceBounds.max}
              onChange={(event) => setPriceCap(Number(event.target.value))}
              style={rangeInput}
            />
            <div style={rangeBounds}>
              <span>{formatCurrency(priceBounds.min)}</span>
              <span>{formatCurrency(priceBounds.max)}</span>
            </div>
          </>
        ) : (
          <p style={filterHelperText}>Price filters will appear once listings load.</p>
        )}
      </FilterSection>

      <FilterSection title="Condition filter">
        <div className="category-group">
          <button
            type="button"
            className={`category-pill ${selectedCondition === "all" ? "active" : ""}`}
            onClick={() => setSelectedCondition("all")}
          >
            All conditions
          </button>
          {conditions.map((condition) => (
            <button
              key={condition}
              type="button"
              className={`category-pill ${selectedCondition === condition ? "active" : ""}`}
              onClick={() => setSelectedCondition(condition)}
            >
              {formatLabel(condition)}
            </button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Brand filter">
        <label className="sort-label" style={{ display: "block", marginBottom: "8px" }}>Select brand</label>
        <select
          className="sort-select"
          style={{ width: "100%" }}
          value={selectedBrand}
          onChange={(event) => setSelectedBrand(event.target.value)}
        >
          <option value="all">All brands</option>
          {brands.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </FilterSection>
    </aside>
  );
}

function FilterSection({ title, children }) {
  return (
    <section style={filterSection}>
      <h4 style={filterSectionTitle}>{title}</h4>
      {children}
    </section>
  );
}

function InfoChip({ title, value }) {
  return (
    <div style={infoChip}>
      <span style={infoChipTitle}>{title}</span>
      <strong style={infoChipValue}>{value}</strong>
    </div>
  );
}

function SearchGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      style={searchIcon}
    >
      <path
        d="M21 21L16.65 16.65M10.75 18.5A7.75 7.75 0 1 0 10.75 3a7.75 7.75 0 0 0 0 15.5Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function HeroProductShowcase({
  activeIndex,
  getImageUrl,
  isMobile,
  isTablet,
  items,
  loading,
  onNext,
  onPrevious,
  onSelect,
  onViewProduct,
  previewItems,
  totalLiveListings,
}) {
  if (loading && !items.length) {
    return (
      <aside style={showcaseShell}>
        <div style={showcaseHeader}>
          <div>
            <p style={showcaseEyebrow}>Live Showcase</p>
            <h2 style={showcaseTitle}>Loading recent verified products...</h2>
          </div>
          <span style={showcaseCountBadge}>Refreshing inventory</span>
        </div>

        <div style={showcaseLoadingState}>
          <div style={showcaseLoadingImage} />
          <div style={showcaseLoadingLines}>
            <div style={{ ...showcaseLoadingLine, width: "42%" }} />
            <div style={{ ...showcaseLoadingLine, width: "88%" }} />
            <div style={{ ...showcaseLoadingLine, width: "68%" }} />
            <div style={{ ...showcaseLoadingLine, width: "52%" }} />
          </div>
        </div>
      </aside>
    );
  }

  if (!items.length) {
    return (
      <aside style={showcaseShell}>
        <div style={showcaseHeader}>
          <div>
            <p style={showcaseEyebrow}>Live Showcase</p>
            <h2 style={showcaseTitle}>Recent verified arrivals</h2>
          </div>
          <span style={showcaseCountBadge}>0 live products</span>
        </div>

        <div style={showcaseEmptyState}>
          <span style={showcaseEmptyBadge}>ManagedResale</span>
          <h3 style={showcaseEmptyTitle}>New verified products will appear here soon.</h3>
          <p style={showcaseEmptyText}>
            As soon as approved listings are available, this showcase will rotate through them automatically.
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside style={showcaseShell}>
      <div style={showcaseHeader}>
        <div>
          <p style={showcaseEyebrow}>Recent verified products</p>
          <h2 style={showcaseTitle}>Live marketplace showcase</h2>
        </div>

        <div style={showcaseHeaderActions}>
          <span style={showcaseCountBadge}>
            {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
          {items.length > 1 && (
            <div style={showcaseArrowGroup}>
              <button type="button" style={showcaseArrowButton} onClick={onPrevious} aria-label="Previous product">
                {"<"}
              </button>
              <button type="button" style={showcaseArrowButton} onClick={onNext} aria-label="Next product">
                {">"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div style={showcaseViewport}>
        <div
          style={{
            ...showcaseTrack,
            transform: `translateX(-${activeIndex * 100}%)`,
          }}
        >
          {items.map((product, index) => (
            <article
              key={product.id ?? index}
              style={{
                ...showcaseSlide,
                gridTemplateColumns: isMobile ? "1fr" : "minmax(220px, 0.82fr) minmax(0, 1.18fr)",
              }}
            >
              <div
                style={{
                  ...showcaseImagePanel,
                  minHeight: isMobile ? "190px" : "250px",
                }}
              >
                <img
                  src={getImageUrl(product.image?.image_path || product.images?.[0]?.image_path || null)}
                  alt={getListingDisplayName(product)}
                  style={{
                    ...showcaseImage,
                    minHeight: isMobile ? "190px" : "250px",
                  }}
                  onError={(event) => {
                    event.target.src = "https://placehold.co/900x700/f8fafc/0f172a?text=ManagedResale";
                  }}
                />
                <div style={showcaseImageOverlay}>
                  <span style={showcaseVerifiedBadge}>Verified</span>
                  <span style={showcaseCategoryBadge}>
                    {formatLabel(product.category || "Marketplace")}
                  </span>
                </div>
              </div>

              <div style={showcaseContent}>
                <div style={showcaseContentTop}>
                  <span style={showcaseMetaLabel}>Recently listed</span>
                  <h3
                    style={{
                      ...showcaseProductTitle,
                      fontSize: isMobile ? "24px" : "28px",
                    }}
                  >
                    {getListingDisplayName(product)}
                  </h3>
                  <p style={showcaseProductText}>
                    {product.brand || "ManagedResale inventory"} • {formatLabel(product.condition || "verified")}
                  </p>
                </div>

                <div
                  style={{
                    ...showcaseFactGrid,
                    gridTemplateColumns: isMobile ? "repeat(2, minmax(0, 1fr))" : "repeat(3, minmax(0, 1fr))",
                  }}
                >
                  <div style={showcaseFactCard}>
                    <span style={showcaseFactLabel}>Price</span>
                    <strong style={showcaseFactValue}>{formatCurrency(getPriceValue(product))}</strong>
                  </div>
                  <div style={showcaseFactCard}>
                    <span style={showcaseFactLabel}>Condition</span>
                    <strong style={showcaseFactValue}>{formatLabel(product.condition || "verified")}</strong>
                  </div>
                  <div style={showcaseFactCard}>
                    <span style={showcaseFactLabel}>Category</span>
                    <strong style={showcaseFactValue}>{formatLabel(product.category || "General")}</strong>
                  </div>
                </div>

                <div
                  style={{
                    ...showcaseFooter,
                    flexDirection: isTablet && !isMobile ? "column" : "row",
                    alignItems: isTablet && !isMobile ? "stretch" : "center",
                  }}
                >
                  <div style={showcaseFooterMeta}>
                    <span style={showcaseFooterLabel}>{totalLiveListings} live verified listings</span>
                    <p style={showcaseFooterText}>Auto-rotating every 5 seconds</p>
                  </div>
                  <button type="button" style={showcasePrimaryButton} onClick={() => onViewProduct(product)}>
                    View Product
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {previewItems.length > 0 && (
        <div
          style={{
            ...showcasePreviewGrid,
            gridTemplateColumns: isMobile ? "1fr" : `repeat(${previewItems.length}, minmax(0, 1fr))`,
          }}
        >
          {previewItems.map(({ index, product }) => (
            <button
              key={product.id ?? index}
              type="button"
              onClick={() => onSelect(index)}
              style={showcasePreviewCard}
            >
              <img
                src={getImageUrl(product.image?.image_path || product.images?.[0]?.image_path || null)}
                alt={getListingDisplayName(product)}
                style={showcasePreviewImage}
                onError={(event) => {
                  event.target.src = "https://placehold.co/400x300/f8fafc/0f172a?text=ManagedResale";
                }}
              />
              <div style={showcasePreviewBody}>
                <span style={showcasePreviewLabel}>{formatLabel(product.category || "Marketplace")}</span>
                <h4 style={showcasePreviewTitle}>{getListingDisplayName(product)}</h4>
                <p style={showcasePreviewPrice}>{formatCurrency(getPriceValue(product))}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {items.length > 1 && (
        <div style={showcaseDots}>
          {items.map((product, index) => (
            <button
              key={product.id ?? index}
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Go to product ${index + 1}`}
              style={{
                ...showcaseDot,
                ...(index === activeIndex ? showcaseDotActive : null),
              }}
            />
          ))}
        </div>
      )}
    </aside>
  );
}

const heroContainer = {
  width: "min(1500px, calc(100% - 48px))",
  margin: "0 auto",
};

const heroSection = {
  padding: "18px 0 12px",
};

const heroPanel = {
  background: "linear-gradient(180deg, #FFFFFF 0%, #F8FBFF 100%)",
  borderRadius: "30px",
  border: `1px solid ${COLORS.border}`,
  boxShadow: "0 20px 50px rgba(15, 23, 42, 0.06)",
  display: "grid",
  gap: "22px",
  alignItems: "stretch",
  position: "relative",
  overflow: "hidden",
};

const heroBody = {
  display: "grid",
  gap: "20px",
  alignItems: "stretch",
};

const heroCopy = {
  display: "grid",
  gap: "16px",
  alignContent: "center",
};

const heroBadge = {
  width: "fit-content",
  padding: "8px 14px",
  borderRadius: "999px",
  background: "rgba(99, 91, 255, 0.08)",
  border: "1px solid rgba(99, 91, 255, 0.14)",
  color: COLORS.primary,
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.12em",
};

const heroTitle = {
  margin: 0,
  color: COLORS.heading,
  fontSize: "44px",
  lineHeight: 1.05,
  fontWeight: 800,
  letterSpacing: "-0.04em",
  maxWidth: "11ch",
};

const heroText = {
  margin: 0,
  color: COLORS.body,
  fontSize: "15px",
  lineHeight: 1.6,
  maxWidth: "50ch",
};

const heroSearchRow = {
  display: "grid",
  gap: "12px",
  width: "100%",
  padding: "10px",
  borderRadius: "999px",
  background: COLORS.card,
  border: `1px solid ${COLORS.border}`,
  boxShadow: "0 18px 36px rgba(15, 23, 42, 0.08)",
};

const heroSearchInputWrap = {
  minHeight: "62px",
  display: "flex",
  alignItems: "center",
  gap: "14px",
  padding: "0 20px",
  borderRadius: "999px",
  background: "#F8FAFC",
  border: `1px solid ${COLORS.border}`,
};

const heroSearchInput = {
  minHeight: "62px",
  width: "100%",
  border: "none",
  outline: "none",
  padding: 0,
  background: "transparent",
  color: COLORS.heading,
  fontSize: "15px",
};

const heroSearchButton = {
  minHeight: "62px",
  border: "none",
  borderRadius: "999px",
  padding: "0 30px",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  fontWeight: 800,
  fontSize: "15px",
  cursor: "pointer",
  boxShadow: "0 16px 28px rgba(99, 91, 255, 0.2)",
};

const searchIcon = {
  width: "20px",
  height: "20px",
  color: "#94A3B8",
  flexShrink: 0,
};

const heroMetaRow = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
  gap: "12px",
};

const infoChip = {
  background: COLORS.card,
  border: `1px solid ${COLORS.border}`,
  borderRadius: "16px",
  padding: "14px 16px",
  display: "grid",
  gap: "4px",
};

const infoChipTitle = {
  color: COLORS.muted,
  fontSize: "12px",
  fontWeight: 700,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const infoChipValue = {
  color: COLORS.heading,
  fontSize: "14px",
  fontWeight: 700,
  lineHeight: 1.45,
};

const showcaseShell = {
  background: "linear-gradient(180deg, #071223 0%, #0B1730 100%)",
  borderRadius: "28px",
  padding: "20px",
  color: "#FFFFFF",
  display: "grid",
  gap: "16px",
  alignContent: "start",
  minWidth: 0,
  boxShadow: "0 24px 48px rgba(8, 18, 37, 0.28)",
};

const showcaseHeader = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  alignItems: "center",
  flexWrap: "wrap",
};

const showcaseEyebrow = {
  margin: 0,
  color: "#8FB4FF",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
};

const showcaseTitle = {
  margin: "8px 0 0",
  color: "#FFFFFF",
  fontSize: "26px",
  lineHeight: 1.08,
  letterSpacing: "-0.03em",
};

const showcaseHeaderActions = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  flexWrap: "wrap",
};

const showcaseCountBadge = {
  padding: "8px 12px",
  borderRadius: "999px",
  background: "rgba(255, 255, 255, 0.08)",
  color: "#D9E7FF",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const showcaseArrowGroup = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
};

const showcaseArrowButton = {
  width: "42px",
  height: "42px",
  borderRadius: "999px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  background: "rgba(255, 255, 255, 0.06)",
  color: "#FFFFFF",
  fontSize: "18px",
  cursor: "pointer",
};

const showcaseViewport = {
  overflow: "hidden",
  borderRadius: "24px",
  width: "100%",
};

const showcaseTrack = {
  display: "flex",
  width: "100%",
  transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)",
};

const showcaseSlide = {
  boxSizing: "border-box",
  flex: "0 0 100%",
  width: "100%",
  minWidth: "100%",
  display: "grid",
  gap: "16px",
  background: "rgba(255, 255, 255, 0.06)",
  borderRadius: "24px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  padding: "16px",
};

const showcaseImagePanel = {
  position: "relative",
  background: "#FFFFFF",
  borderRadius: "22px",
  overflow: "hidden",
};

const showcaseImage = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
  display: "block",
};

const showcaseImageOverlay = {
  position: "absolute",
  left: "16px",
  right: "16px",
  bottom: "16px",
  display: "flex",
  justifyContent: "space-between",
  gap: "10px",
  alignItems: "center",
  flexWrap: "wrap",
};

const showcaseVerifiedBadge = {
  padding: "8px 12px",
  borderRadius: "999px",
  background: "rgba(20, 184, 166, 0.92)",
  color: "#ECFEFF",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const showcaseCategoryBadge = {
  padding: "8px 12px",
  borderRadius: "999px",
  background: "rgba(8, 18, 37, 0.84)",
  color: "#FFFFFF",
  fontSize: "12px",
  fontWeight: 700,
};

const showcaseContent = {
  display: "grid",
  gap: "14px",
  alignContent: "space-between",
  minWidth: 0,
};

const showcaseContentTop = {
  display: "grid",
  gap: "8px",
  minWidth: 0,
};

const showcaseMetaLabel = {
  color: "#8FB4FF",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
};

const showcaseProductTitle = {
  margin: 0,
  color: "#FFFFFF",
  lineHeight: 1.08,
  letterSpacing: "-0.03em",
  overflowWrap: "break-word",
  wordBreak: "break-word",
  display: "-webkit-box",
  WebkitLineClamp: 3,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
};

const showcaseProductText = {
  margin: 0,
  color: "#B6C5DC",
  fontSize: "14px",
  lineHeight: 1.55,
  overflowWrap: "anywhere",
};

const showcaseFactGrid = {
  display: "grid",
  gap: "10px",
};

const showcaseFactCard = {
  background: "rgba(255, 255, 255, 0.06)",
  borderRadius: "18px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  padding: "12px",
  display: "grid",
  gap: "6px",
  minWidth: 0,
};

const showcaseFactLabel = {
  color: "#AFC5E8",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
};

const showcaseFactValue = {
  color: "#FFFFFF",
  fontSize: "14px",
  fontWeight: 800,
  lineHeight: 1.4,
  overflowWrap: "anywhere",
};

const showcaseFooter = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
};

const showcaseFooterMeta = {
  display: "grid",
  gap: "6px",
  minWidth: 0,
  flex: "1 1 220px",
};

const showcaseFooterLabel = {
  color: "#FFFFFF",
  fontSize: "15px",
  fontWeight: 800,
};

const showcaseFooterText = {
  margin: 0,
  color: "#9FB2D2",
  fontSize: "12px",
  lineHeight: 1.5,
};

const showcasePrimaryButton = {
  minHeight: "44px",
  border: "none",
  borderRadius: "14px",
  padding: "0 16px",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  fontWeight: 800,
  cursor: "pointer",
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxShadow: "0 16px 28px rgba(99, 91, 255, 0.22)",
};

const showcasePreviewGrid = {
  display: "grid",
  gap: "10px",
};

const showcasePreviewCard = {
  display: "grid",
  gridTemplateColumns: "64px minmax(0, 1fr)",
  gap: "10px",
  alignItems: "center",
  padding: "9px",
  borderRadius: "18px",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  background: "rgba(255, 255, 255, 0.05)",
  color: "#FFFFFF",
  cursor: "pointer",
  textAlign: "left",
};

const showcasePreviewImage = {
  width: "64px",
  height: "64px",
  borderRadius: "14px",
  objectFit: "cover",
  display: "block",
};

const showcasePreviewBody = {
  display: "grid",
  gap: "6px",
  minWidth: 0,
};

const showcasePreviewLabel = {
  color: "#8FB4FF",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
};

const showcasePreviewTitle = {
  margin: 0,
  color: "#FFFFFF",
  fontSize: "13px",
  fontWeight: 700,
  lineHeight: 1.35,
};

const showcasePreviewPrice = {
  margin: 0,
  color: "#DCE8FF",
  fontSize: "12px",
  fontWeight: 800,
};

const showcaseDots = {
  display: "flex",
  gap: "8px",
  justifyContent: "center",
  alignItems: "center",
};

const showcaseDot = {
  width: "10px",
  height: "10px",
  borderRadius: "999px",
  border: "none",
  background: "rgba(255, 255, 255, 0.22)",
  cursor: "pointer",
};

const showcaseDotActive = {
  width: "28px",
  background: "#FFFFFF",
};

const showcaseEmptyState = {
  minHeight: "320px",
  borderRadius: "24px",
  background: "rgba(255, 255, 255, 0.05)",
  border: "1px dashed rgba(255, 255, 255, 0.14)",
  display: "grid",
  placeItems: "center",
  textAlign: "center",
  padding: "32px",
};

const showcaseEmptyBadge = {
  display: "inline-flex",
  padding: "8px 12px",
  borderRadius: "999px",
  background: "rgba(255, 255, 255, 0.08)",
  color: "#DCE8FF",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const showcaseEmptyTitle = {
  margin: "18px 0 0",
  color: "#FFFFFF",
  fontSize: "24px",
  fontWeight: 800,
  lineHeight: 1.12,
  letterSpacing: "-0.03em",
};

const showcaseEmptyText = {
  margin: "12px 0 0",
  color: "#AFC5E8",
  fontSize: "15px",
  lineHeight: 1.7,
  maxWidth: "34ch",
};

const showcaseLoadingState = {
  minHeight: "320px",
  borderRadius: "24px",
  background: "rgba(255, 255, 255, 0.05)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  padding: "18px",
  display: "grid",
  gap: "18px",
};

const showcaseLoadingImage = {
  minHeight: "190px",
  borderRadius: "20px",
  background:
    "linear-gradient(90deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0.06) 100%)",
};

const showcaseLoadingLines = {
  display: "grid",
  gap: "12px",
};

const showcaseLoadingLine = {
  height: "14px",
  borderRadius: "999px",
  background:
    "linear-gradient(90deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0.06) 100%)",
};

const filterSection = {
  display: "grid",
  gap: "14px",
  paddingTop: "22px",
  borderTop: `1px solid ${COLORS.border}`,
};

const filterSectionTitle = {
  margin: 0,
  color: COLORS.heading,
  fontSize: "13px",
  fontWeight: 800,
};

const rangeMetaRow = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  alignItems: "center",
};

const rangeLabel = {
  color: COLORS.body,
  fontSize: "13px",
  fontWeight: 600,
};

const rangeValue = {
  color: COLORS.heading,
  fontSize: "15px",
  fontWeight: 800,
};

const rangeInput = {
  width: "100%",
  accentColor: COLORS.primary,
  cursor: "pointer",
};

const rangeBounds = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  color: COLORS.muted,
  fontSize: "12px",
  fontWeight: 700,
};

const filterHelperText = {
  margin: 0,
  color: COLORS.muted,
  fontSize: "13px",
  lineHeight: 1.5,
};

const mobileActionRow = {
  display: "flex",
  justifyContent: "flex-start",
};

const filterToggleButton = {
  minHeight: "46px",
  borderRadius: "999px",
  border: `1px solid ${COLORS.border}`,
  background: COLORS.card,
  color: COLORS.heading,
  padding: "0 18px",
  fontWeight: 800,
  cursor: "pointer",
  boxShadow: "0 12px 24px rgba(15, 23, 42, 0.04)",
};

const activeFiltersRow = {
  display: "flex",
  gap: "10px",
  flexWrap: "wrap",
  alignItems: "center",
};

const activeFilterPill = {
  padding: "9px 12px",
  borderRadius: "999px",
  background: "#FFFFFF",
  border: `1px solid ${COLORS.border}`,
  color: COLORS.body,
  fontSize: "13px",
  fontWeight: 700,
};

const clearInlineButton = {
  border: "none",
  background: "transparent",
  color: COLORS.primary,
  fontSize: "13px",
  fontWeight: 800,
  cursor: "pointer",
  padding: "6px 0",
};

const emptyState = {
  background: COLORS.card,
  borderRadius: "26px",
  border: `1px dashed ${COLORS.border}`,
  padding: "56px 24px",
  color: COLORS.muted,
  textAlign: "center",
  fontSize: "16px",
  lineHeight: 1.7,
};

const toastNotice = {
  position: "fixed",
  right: "24px",
  bottom: "24px",
  zIndex: 60,
  background: COLORS.heading,
  color: "#F8FAFC",
  padding: "12px 18px",
  borderRadius: "999px",
  boxShadow: "0 16px 32px rgba(15, 23, 42, 0.2)",
};

export default BuyerPage;
