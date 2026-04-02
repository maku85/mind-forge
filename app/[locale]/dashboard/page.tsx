import DashboardContent from "@/components/DashboardContent";

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'it' }];
}

export default async function DashboardPage() {
  return <DashboardContent />;
}
