import Header from "@/components/Header";
import DailyTraining from "@/components/DailyTraining";
import GameList from "@/components/GameList";
import Statistics from "@/components/Statistics";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "it" }];
}

export default function Home() {
  return (
    <div>
      <Header />
      <main className="max-w-3xl mx-auto px-6 pb-16">
        <DailyTraining />
        <GameList />
        <Statistics />
      </main>
    </div>
  );
}
