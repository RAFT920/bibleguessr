import GameSetup from "./components/main/game/GameSetup";
import RoundHistory from "./components/main/RoundHistory";
import SiteFooter from "./components/footer/SiteFooter";
import SiteHeader from "./components/header/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="site-container grid flex-1 items-start gap-6 py-[clamp(28px,6vw,76px)] compact:gap-4 compact:py-5 game-wide:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)] wide-screen:gap-8 wide-screen:py-22 ultra-wide:gap-10 ultra-wide:py-26">
        <GameSetup />
        <RoundHistory />
      </main>
      <SiteFooter />
    </>
  );
}
