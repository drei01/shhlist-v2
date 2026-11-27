import React from 'react';
import ReactDOM from 'react-dom';
import { act, Simulate } from 'react-dom/test-utils';
import App from './App';
import type { DataSnapshot } from 'firebase/database';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { onValue } from 'firebase/database';

jest.mock('./firebase', () => ({ db: {}, auth: {} }));
jest.mock('firebase/auth', () => ({ onAuthStateChanged: jest.fn(), signOut: jest.fn() }));
jest.mock('firebase/database', () => ({
  ref: (_db: unknown, path: string) => path,
  query: (path: string) => path,
  orderByChild: jest.fn(), startAt: jest.fn(), endAt: jest.fn(),
  onValue: jest.fn()
}));
jest.mock('./components/TodoList', () => ({ code }: { code: string }) => <div data-testid="selected-list">{code}</div>);
jest.mock('./components/Auth', () => () => <div>Sign in</div>);
jest.mock('./components/CreateList', () => () => <div>Create list form</div>);

it('loads friendProjects by code and opens owned and friend lists from the sidebar', () => {
  const listeners: Record<string, (snapshot: DataSnapshot) => void> = {};
  const unsubscribers: jest.Mock[] = [];
  jest.mocked(onAuthStateChanged).mockImplementation((_auth, callback) => {
    if (typeof callback === 'function') callback({ uid: 'owner' } as User);
    return jest.fn();
  });
  jest.mocked(onValue).mockImplementation((path, callback) => {
    listeners[String(path)] = callback;
    const unsubscribe = jest.fn();
    unsubscribers.push(unsubscribe);
    return unsubscribe;
  });
  const root = document.createElement('div');
  document.body.appendChild(root);
  window.location.hash = '/';
  const emit = (path: string, value: unknown) => act(() => listeners[path]({ val: () => value } as DataSnapshot));
  const click = (label: string) => act(() => Simulate.click(Array.from(root.querySelectorAll('button')).find((button) => button.textContent === label || button.getAttribute('aria-label') === label)!));

  try {
    act(() => { ReactDOM.render(<App />, root); });
    emit('users/owner', { name: 'Owner', friendProjects: { first: { code: 'FRND' }, duplicate: { code: 'FRND' }, deleted: { code: 'GONE' } } });
    emit('lists', { MINE: { title: 'Groceries', uid: 'owner' } });
    emit('lists/FRND', { title: 'Weekend plans', uid: 'friend' });
    emit('lists/GONE', null);

    expect(root.querySelector<HTMLElement>('[aria-label="My lists"]')!.textContent).toContain('Groceries');
    expect(root.querySelector<HTMLElement>('[aria-label="Friends Lists"]')!.textContent).toBe('Weekend plans');
    expect(jest.mocked(onValue).mock.calls.filter(([path]) => String(path) === 'lists/FRND')).toHaveLength(1);
    click('Open menu');
    click('Weekend plans');
    expect(root.querySelector<HTMLElement>('h1')!.textContent).toBe('Weekend plans');
    expect(root.querySelector<HTMLElement>('[data-testid="selected-list"]')!.textContent).toBe('FRND');
    expect(root.querySelector<HTMLInputElement>('.drawer-toggle')!.checked).toBe(false);

    emit('lists', {});
    expect(root.querySelector<HTMLElement>('[data-testid="selected-list"]')!.textContent).toBe('FRND');
    emit('lists/FRND', { title: 'Updated plans', uid: 'friend' });
    expect(root.querySelector<HTMLElement>('h1')!.textContent).toBe('Updated plans');
    emit('users/owner', { friendProjects: {} });
    expect(root.querySelector<HTMLElement>('[aria-label="Friends Lists"]')!.textContent).toContain('No friends lists yet.');
  } finally {
    act(() => { ReactDOM.unmountComponentAtNode(root); });
    root.remove();
  }
  unsubscribers.forEach((unsubscribe) => expect(unsubscribe).toHaveBeenCalled());
});
