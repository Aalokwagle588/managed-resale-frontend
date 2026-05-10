const GENERIC_LISTING_TITLES = new Set([
  "approved product",
  "marketplace product",
  "verified product",
  "managed resale product",
  "managedresale product",
]);

export function getListingDisplayName(item, fallback = "Untitled Product") {
  const originalName = item?.product_name?.trim();
  const listingTitle = item?.title?.trim();

  if (originalName) {
    return originalName;
  }

  if (listingTitle && !GENERIC_LISTING_TITLES.has(listingTitle.toLowerCase())) {
    return listingTitle;
  }

  return fallback;
}
