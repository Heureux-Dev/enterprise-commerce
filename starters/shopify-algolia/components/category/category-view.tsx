import { notFound } from "next/navigation"
import { SearchParamsType } from "types"
import { getCollection, getProductsByCollectionTag } from "lib/algolia"
import { SearchView } from "components/search-view"
import { CategoryLandingPage } from "./category-landing-page"

interface CategoryViewProps {
  params: { slug: string; page?: string }
  searchParams?: SearchParamsType
  basePath?: string
}

export async function CategoryView({ params, searchParams = {}, basePath }: CategoryViewProps) {
  const collection = await getCollection(params.slug)

  if (!collection) return notFound()

  let pageDisplayType = ""

  if (collection.handle === "sports-and-outdoors") {
    // Special case for "sports-and-outdoors" collection
    pageDisplayType = "CLP" // Force CLP for this collection
  } else {
    // Use the pageDisplayTypeMetafield from the collection
    pageDisplayType = collection.pageDisplayTypeMetafield?.value || "PLP"
  }

  console.log({pageDisplayType})

  // Check if this should be a CLP based on the pageDisplayTypeMetafield
  const shouldShowCLP = pageDisplayType === "CLP"

  // If it's a CLP, fetch products by collection tag and render CLP
  if (shouldShowCLP) {
    // Convert collection handle to tag format (e.g., "sports-outdoors" -> "sports-and-outdoors")
    const products = await getProductsByCollectionTag(collection.handle, 20) // Get more products for CLP

    return <CategoryLandingPage collection={collection} products={products} basePath={basePath} />
  }

  // Default to PLP (SearchView) if metafield is null or not "CLP"
  return <SearchView searchParams={searchParams} params={params} collection={collection} basePath={basePath} />
}
