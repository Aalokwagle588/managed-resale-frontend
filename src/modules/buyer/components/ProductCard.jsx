import { getListingDisplayName } from "../../shared/utils/listingDisplay";

function formatLabel(value) {
  if (!value) return "Verified";

  return value
    .toString()
    .replaceAll("-", " ")
    .replaceAll("_", " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatCurrency(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString()}`;
}

function ProductCard({
  product,
  onAddToCart,
  onSaveToggle,
  getImageUrl,
  inCart = false,
  onCardClick,
  saved = false,
  onPrimaryAction,
}) {
  const priceValue = Number(product.listing_price || product.buy_price || 0);
  const imageUrl = getImageUrl(product.image?.image_path || product.images?.[0]?.image_path || null);
  const productName = getListingDisplayName(product);

  return (
    <article className="product-card" onClick={() => onCardClick?.(product)}>
      <div className="product-image-wrap">
        <div
          className="product-image-backdrop"
          style={{ backgroundImage: `url("${imageUrl}")` }}
          aria-hidden="true"
        />
        <div className="product-image-scrim" aria-hidden="true" />
        <img
          className="product-image"
          src={imageUrl}
          alt={productName}
          onError={(event) => {
            event.target.src = "https://placehold.co/500x400/f8fafc/0f172a?text=ManagedResale";
          }}
        />
        <span className="verified-pill">VERIFIED</span>
        <button
          type="button"
          className={`wishlist-circle ${saved ? "active" : ""}`}
          onClick={(event) => {
            event.stopPropagation();
            onSaveToggle(product);
          }}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        >
          {saved ? "❤️" : "♡"}
        </button>
      </div>

      <div className="product-body">
        <div className="meta-row">
          <span className="category-tag">{product.category || "Other"}</span>
          <span className="condition-text">{formatLabel(product.condition || "Good")}</span>
        </div>

        <h3 className="product-title">{productName}</h3>
        <p className="brand-meta">
          {product.brand || "Brand"} • {product.category || "Category"}
        </p>

        <div className="price-text">{formatCurrency(priceValue)}</div>
        <p className="price-helper">Verified resale price</p>

        <div className="product-actions">
          <button
            type="button"
            className="btn-buy"
            onClick={(event) => {
              event.stopPropagation();
              onPrimaryAction?.(product);
            }}
          >
            Buy Now
          </button>
          <button
            type="button"
            className={`btn-cart ${inCart ? "active" : ""}`}
            onClick={(event) => {
              event.stopPropagation();
              onAddToCart(product);
            }}
            disabled={inCart}
          >
            {inCart ? "In Cart" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
