import Header from "@/components/Header";
import DailyTraining from "@/components/DailyTraining";
import GameList from "@/components/GameList";
import Statistics from "@/components/Statistics";

export function generateStaticParams() {
  return [{ locale: 'en' }, { locale: 'it' }];
}

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Header />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <DailyTraining />
        <GameList />
        <Statistics />
      </main>
    </div>
  );
}
