import React from 'react';
import { fireEvent, render, screen, waitForElementToBeRemoved, within } from '@testing-library/react';
import ProjectsSection from './ProjectsSection';

jest.mock('../components/cd/LargeProjectBrowser', () => function MockProjectBrowser({ project }) {
  const React = require('react');
  return React.createElement('div', { 'data-testid': 'project-preview' }, project.title);
});

jest.mock('../components/cd/DigitalCD', () => function MockDigitalCD({ project, onDragStart, onDrag, onDragEnd }) {
  const React = require('react');
  return React.createElement('span', {
    'data-testid': `disc-${project?.id || 'empty'}`,
    onMouseDown: () => onDragStart?.(),
    onMouseMove: (event) => onDrag?.(event, { point: { x: event.clientX, y: event.clientY } }),
    onMouseUp: (event) => onDragEnd?.(event, { point: { x: event.clientX, y: event.clientY } }),
  });
});

const projects = [
  { id: 'alpha', num: '01', title: 'Alpha', category: 'Web', year: '2025', githubUrl: 'https://github.com/DevM15/Alpha' },
  { id: 'beta', num: '02', title: 'Beta', category: 'Tools', year: '2026', githubUrl: 'https://github.com/DevM15/Beta' },
];

const repositories = [
  {
    id: 1, name: 'Alpha', full_name: 'DevM15/Alpha', html_url: 'https://github.com/DevM15/Alpha',
    created_at: '2025-01-01T00:00:00Z', private: false, fork: false, archived: false,
    description: 'Alpha project', language: 'JavaScript', topics: [], homepage: null,
  },
  {
    id: 2, name: 'Beta', full_name: 'DevM15/Beta', html_url: 'https://github.com/DevM15/Beta',
    created_at: '2026-01-01T00:00:00Z', private: false, fork: false, archived: false,
    description: 'Beta project', language: 'TypeScript', topics: [], homepage: null,
  },
];

const originalFetch = global.fetch;

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => repositories,
  });
});

afterEach(() => {
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});

test('starts with an empty player and opens, replaces, and ejects project previews', async () => {
  render(<ProjectsSection projects={projects} />);

  await waitForElementToBeRemoved(() => screen.queryByRole('status'));
  const player = screen.getByRole('region', { name: 'Compact disc player' });
  expect(within(player).getByText('No disc loaded')).toBeInTheDocument();
  expect(screen.queryByTestId('project-preview')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Load Alpha' }));
  expect(await screen.findByTestId('project-preview')).toHaveTextContent('Alpha');
  expect(screen.getByRole('dialog', { name: 'Alpha' })).toHaveAttribute('aria-modal', 'true');
  const loadedPlayer = screen.getByRole('region', { name: 'Compact disc player' });
  expect(within(loadedPlayer).getByText('Alpha', { selector: 'p' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Load Alpha/ })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Load Beta' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /Load Beta/ }));
  expect(await screen.findByText('Beta', { selector: '[data-testid="project-preview"]' })).toBeInTheDocument();
  const replacedPlayer = screen.getByRole('region', { name: 'Compact disc player' });
  expect(within(replacedPlayer).getByText('Beta', { selector: 'p' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Load Alpha' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Load Beta/ })).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Close project preview' }));
  expect(await screen.findByText('No disc loaded')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Load Alpha' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Load Beta' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Load Alpha' }));
  expect(await screen.findByRole('dialog')).toBeInTheDocument();
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Choose a project' })).toHaveFocus();
});

test('dragging only loads when released over the player and suppresses the outside-release click', async () => {
  render(<ProjectsSection projects={projects} />);

  await waitForElementToBeRemoved(() => screen.queryByRole('status'));
  const player = screen.getByRole('region', { name: 'Compact disc player' });
  jest.spyOn(player, 'getBoundingClientRect').mockReturnValue({
    left: 100, top: 100, right: 200, bottom: 200, width: 100, height: 100, x: 100, y: 100,
    toJSON: () => ({}),
  });
  const alphaCard = screen.getByRole('button', { name: 'Load Alpha' });
  const alphaDisc = within(alphaCard).getByTestId('disc-alpha');

  fireEvent.mouseDown(alphaDisc);
  fireEvent.mouseMove(alphaDisc, { clientX: 40, clientY: 40 });
  fireEvent.mouseUp(alphaDisc, { clientX: 40, clientY: 40 });
  fireEvent.click(alphaCard);
  expect(screen.queryByTestId('project-preview')).not.toBeInTheDocument();
  expect(within(player).getByText('No disc loaded')).toBeInTheDocument();

  await new Promise((resolve) => window.setTimeout(resolve, 1));
  fireEvent.mouseDown(alphaDisc);
  fireEvent.mouseMove(alphaDisc, { clientX: 150, clientY: 150 });
  fireEvent.mouseUp(alphaDisc, { clientX: 150, clientY: 150 });
  expect(await screen.findByTestId('project-preview')).toHaveTextContent('Alpha');
});

test('uses public GitHub repositories only and appends uncatalogued projects', async () => {
  global.fetch.mockResolvedValue({
    ok: true,
    json: async () => [
      ...repositories,
      {
        id: 3, name: 'Gamma', full_name: 'DevM15/Gamma', html_url: 'https://github.com/DevM15/Gamma',
        created_at: '2024-01-01T00:00:00Z', private: false, fork: false, archived: false,
        description: 'Gamma project', language: 'Python', topics: [], homepage: null,
      },
      {
        id: 4, name: 'Private', full_name: 'DevM15/Private', html_url: 'https://github.com/DevM15/Private',
        created_at: '2024-01-01T00:00:00Z', private: true, fork: false, archived: false,
      },
      {
        id: 5, name: 'Fork', full_name: 'DevM15/Fork', html_url: 'https://github.com/DevM15/Fork',
        created_at: '2024-01-01T00:00:00Z', private: false, fork: true, archived: false,
      },
      {
        id: 6, name: 'Archived', full_name: 'DevM15/Archived', html_url: 'https://github.com/DevM15/Archived',
        created_at: '2024-01-01T00:00:00Z', private: false, fork: false, archived: true,
      },
    ],
  });

  render(<ProjectsSection projects={projects} />);

  expect(await screen.findByRole('button', { name: 'Load Gamma' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Load Private|Load Fork|Load Archived/ })).not.toBeInTheDocument();
  expect(screen.getByText('3 discs')).toBeInTheDocument();
});

test('shows an explicit GitHub error and retains the curated project list', async () => {
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch.mockRejectedValue(new Error('offline'));

  render(<ProjectsSection projects={projects} />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Showing saved project details');
  expect(screen.getByRole('button', { name: 'Load Alpha' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  consoleError.mockRestore();
});
