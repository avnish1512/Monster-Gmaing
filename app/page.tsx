import HeroAnimation from '../components/hero-animation';
import HomeInteractive from '../components/home-interactive';

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <HeroAnimation />
      <HomeInteractive />
    </div>
  );
}
