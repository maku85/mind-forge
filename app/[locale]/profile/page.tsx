import ProfileContent from "@/components/ProfileContent";

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'it' }];
}

export default async function ProfilePage() {
  return <ProfileContent />;
}
