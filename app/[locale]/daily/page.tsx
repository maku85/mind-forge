import DailyContent from "@/components/DailyContent";

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'it' }];
}

export default async function DailyPage() {
  return <DailyContent />;
}
