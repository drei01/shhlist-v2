import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import { act } from 'react-dom/test-utils';
import { onAuthStateChanged } from 'firebase/auth';

// Keep the render test independent of Firebase's network and Node fetch runtime.
jest.mock('./firebase', () => ({ db: {}, auth: {} }));
jest.mock('firebase/auth', () => ({
  onAuthStateChanged: jest.fn(() => jest.fn()),
  signOut: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn()
}));

it('renders without crashing', () => {
  jest.mocked(onAuthStateChanged).mockImplementation(() => jest.fn());
  const div = document.createElement('div');
  act(() => { ReactDOM.render(<App />, div); });
  expect(div.querySelector('h2')?.textContent).toBe('Login');
  act(() => { ReactDOM.unmountComponentAtNode(div); });
});
