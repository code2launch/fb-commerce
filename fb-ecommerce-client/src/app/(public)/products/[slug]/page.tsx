import ProductDetail from "@/app/Components/Products/ProductDetail";
export default function Page({ params }: { params: { slug: string } }) { return <ProductDetail slug={params.slug} />; }
