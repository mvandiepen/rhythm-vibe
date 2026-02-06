import { Layout } from './components/Layout';
import { Settings } from './components/Settings';
import { HomeView, ExercisesView, PracticeView, ResultsView, ProgressView } from './views';
import { useUIStore } from './stores/uiStore';

function App() {
  const { currentView } = useUIStore();

  const renderView = () => {
    switch (currentView) {
      case 'home':
        return <HomeView />;
      case 'exercises':
        return <ExercisesView />;
      case 'practice':
        return <PracticeView />;
      case 'results':
        return <ResultsView />;
      case 'progress':
        return <ProgressView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <Layout>
      {renderView()}
      <Settings />
    </Layout>
  );
}

export default App;
