import React from 'react';
import ReactDOM from 'react-dom';
import { act, Simulate } from 'react-dom/test-utils';
import { onValue, remove } from 'firebase/database';
import type { Database, DataSnapshot } from 'firebase/database';
import type { User } from 'firebase/auth';
import TodoList from './TodoList';

jest.mock('firebase/database', () => ({
  ref: (_db: unknown, path: string) => path,
  onValue: jest.fn(), remove: jest.fn(), push: jest.fn(), update: jest.fn()
}));

it('only offers deletion for items created by the current user, even when they own the list', () => {
  jest.mocked(onValue).mockImplementation((_ref, callback) => {
    callback({ val: () => ({ uid: 'owner', tasks: {
      mine: { title: 'Mine', created_by_uid: 'owner', finished: false },
      friend: { title: 'Friend', created_by_uid: 'friend', finished: false },
      legacy: { title: 'Legacy', finished: false }
    } }) } as DataSnapshot);
    return jest.fn();
  });
  jest.mocked(remove).mockResolvedValue(undefined);
  const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(true);
  const root = document.createElement('div');
  try {
    act(() => { ReactDOM.render(<TodoList db={{} as Database} user={{ uid: 'owner' } as User} code="LIST" userName="Owner" />, root); });
    const buttons = root.querySelectorAll('[aria-label="Delete todo"]');
    expect(buttons).toHaveLength(1);
    expect(buttons[0].closest('li')!.textContent).toContain('Mine');
    act(() => { Simulate.click(buttons[0]); });
    expect(remove).toHaveBeenCalledWith('lists/LIST/tasks/mine');
  } finally {
    act(() => { ReactDOM.unmountComponentAtNode(root); });
    confirmSpy.mockRestore();
  }
});
