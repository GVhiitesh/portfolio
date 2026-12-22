import { useState } from 'react';
import { CosmicIntro } from './components/CosmicIntro';
import { MuseumHallway } from './components/museum/MuseumHallway';

export function App() {
  const [view, setView] = useState<'intro' | 'hallway'>('intro');

  if (view === 'hallway') {
    return <MuseumHallway onBackToIntro={() => setView('intro')} />;
  }

  return <CosmicIntro onEnter={() => setView('hallway')} />;
}

export default App;
