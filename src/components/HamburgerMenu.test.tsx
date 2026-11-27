import React from 'react';
import ReactDOM from 'react-dom';
import { act, Simulate } from 'react-dom/test-utils';
import HamburgerMenu from './HamburgerMenu';

let root: HTMLDivElement;
let displayMode: { matches: boolean; addEventListener: jest.Mock; removeEventListener: jest.Mock };
const originalMatchMedia = window.matchMedia;

beforeEach(() => {
  displayMode = { matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() };
  window.matchMedia = jest.fn(() => displayMode as unknown as MediaQueryList);
  root = document.createElement('div');
  document.body.appendChild(root);
});

afterEach(() => {
  act(() => { ReactDOM.unmountComponentAtNode(root); });
  root.remove();
  window.matchMedia = originalMatchMedia;
});

const renderMenu = () => act(() => {
  ReactDOM.render(<HamburgerMenu lists={[]} friendLists={[]} onSelectList={jest.fn()} onLogout={jest.fn()} onCreateList={jest.fn()} onEnterListCode={jest.fn()}>{(button) => button}</HamburgerMenu>, root);
});
const installButton = () => Array.from(root.querySelectorAll('button')).find((button) => button.textContent === 'Install App');
const offerInstall = (outcome: 'accepted' | 'dismissed' = 'dismissed') => {
  const event = new Event('beforeinstallprompt', { cancelable: true }) as BeforeInstallPromptEvent & { prompt: jest.Mock };
  event.prompt = jest.fn().mockResolvedValue(undefined);
  event.userChoice = Promise.resolve({ outcome });
  act(() => { window.dispatchEvent(event); });
  return event;
};

it('shows Install App beneath Create List only after an install prompt is available', async () => {
  renderMenu();
  expect(installButton()).toBeUndefined();
  const event = offerInstall();
  expect(event.defaultPrevented).toBe(true);
  expect(installButton()!.parentElement!.previousElementSibling!.textContent).toBe('Create List');
  act(() => { Simulate.click(installButton()!); });
  expect(event.prompt).toHaveBeenCalledTimes(1);
  expect(installButton()).toBeUndefined();
  await event.prompt.mock.results[0].value;
  await event.userChoice;
  expect(installButton()).toBeUndefined();
  offerInstall();
  expect(installButton()).toBeDefined();
});

it('hides the action when installed through the browser', () => {
  renderMenu();
  offerInstall();
  act(() => { window.dispatchEvent(new Event('appinstalled')); });
  expect(installButton()).toBeUndefined();
  offerInstall();
  expect(installButton()).toBeUndefined();
});

it('never offers installation when running as an installed app', () => {
  displayMode.matches = true;
  renderMenu();
  offerInstall();
  expect(installButton()).toBeUndefined();
});

it('hides a pending prompt when the display mode changes to standalone', () => {
  renderMenu();
  offerInstall();
  displayMode.matches = true;
  act(() => { displayMode.addEventListener.mock.calls[0][1](); });
  expect(installButton()).toBeUndefined();
});

it('consumes an accepted prompt and ignores later install offers', async () => {
  renderMenu();
  const event = offerInstall('accepted');
  act(() => { Simulate.click(installButton()!); });
  await event.prompt.mock.results[0].value;
  await event.userChoice;
  offerInstall();
  expect(installButton()).toBeUndefined();
});
