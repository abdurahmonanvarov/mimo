import { PagePlaceholder } from "@/components/page-placeholder";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <PagePlaceholder locale={locale} pageKey="partnerOrderDetail" />;
}
