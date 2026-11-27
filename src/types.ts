export interface Todo {
  title: string;
  finished: boolean;
  uid: string;
  created_at?: number;
  created_by?: string;
  created_by_uid?: string;
  toggled_at?: number;
  toggled_by?: string;
  toggled_by_uid?: string;
}

export interface ListData {
  title?: string;
  code?: string;
  uid?: string;
  tasks?: Record<string, Todo>;
}

export interface UserData {
  name?: string;
  friendProjects?: Record<string, { code?: string } | null>;
}
