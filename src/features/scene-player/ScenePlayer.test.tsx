import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScenePlayer } from './ScenePlayer';
import type { SceneDefinition, SceneFrame } from './types';

function Visual({ step, progress }: SceneFrame) {
  return <p data-testid="visual">{`${step}:${progress}`}</p>;
}

const scene: SceneDefinition = {
  id: 'entonnoir',
  title: 'Comment se passe une animation ?',
  legend: 'Une forme par étape.',
  note: 'Sam : cas fictif.',
  steps: [
    { caption: 'Première étape.' },
    { caption: 'Deuxième étape.' },
    { caption: 'Troisième étape.' },
  ],
  conclusion: 'Trois étapes, puis ce qu’il faut retenir.',
  Visual,
};

describe('ScenePlayer', () => {
  it('s’ouvre sur une affiche : l’image complète et le nombre d’étapes', () => {
    render(<ScenePlayer scene={scene} />);
    expect(screen.getByTestId('visual')).toHaveTextContent('2:1');
    expect(screen.getByText('Pas à pas, en 3 étapes')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Lancer l’animation pas à pas, en 3 étapes' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lecture' })).toBeInTheDocument();
  });

  it('dit de quoi parle l’animation et comment la lire', () => {
    render(<ScenePlayer scene={scene} />);
    expect(screen.getByRole('figure', { name: 'Animation : Comment se passe une animation ?' }));
    expect(screen.getAllByText('Une forme par étape.').length).toBeGreaterThan(0);
  });

  it('montre les étapes en haut, et y mène d’un clic', async () => {
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);
    await user.click(screen.getByRole('button', { name: 'Étape suivante' }));

    const steps = screen.getByRole('list', { name: 'Étapes de l’animation' });
    await user.click(within(steps).getByRole('button', { name: 'Étape 3 sur 3' }));

    expect(screen.getByText('Étape 3 sur 3')).toBeInTheDocument();
    expect(screen.getByTestId('visual')).toHaveTextContent('2:1');
    expect(within(steps).getByRole('button', { name: 'Étape 3 sur 3' })).toHaveAttribute(
      'aria-current',
      'step',
    );
    expect(screen.getByRole('button', { name: 'Étape suivante' })).toBeDisabled();
  });

  it('avance d’une étape au clavier, et montre son sous-titre', async () => {
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);

    screen.getByRole('button', { name: 'Étape suivante' }).focus();
    await user.keyboard('{Enter}');
    await user.keyboard('{Enter}');

    expect(screen.getByText('Étape 2 sur 3')).toBeInTheDocument();
    expect(screen.getAllByText('Deuxième étape.')[0]).toBeInTheDocument();
  });

  it('propose le texte complet : légende, étapes et conclusion', () => {
    render(<ScenePlayer scene={scene} />);
    expect(screen.getByText('Lire tout le texte de l’animation')).toBeInTheDocument();
    expect(screen.getAllByText('Troisième étape.').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Trois étapes, puis ce qu’il faut retenir.').length).toBeGreaterThan(
      0,
    );
  });

  it('passe de Lecture à Pause', async () => {
    const user = userEvent.setup();
    render(<ScenePlayer scene={scene} />);

    await user.click(screen.getByRole('button', { name: 'Lecture' }));
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    expect(screen.queryByText('Pas à pas, en 3 étapes')).not.toBeInTheDocument();

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Pause' }));
    });
    expect(screen.getByRole('button', { name: 'Lecture' })).toBeInTheDocument();
  });
});
