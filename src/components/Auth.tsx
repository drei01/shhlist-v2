import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { FirebaseError } from 'firebase/app';
import { auth } from '../firebase';

import type { User } from "firebase/auth";

const Auth = (_props: { setUser: React.Dispatch<React.SetStateAction<User | null>> }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [wrongPassword, setWrongPassword] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const handlePasswordReset = async () => {
    setSendingReset(true);
    try {
      await sendPasswordResetEmail(auth, email);
      alert('A password reset email has been sent. Please check your inbox.');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Unable to send password reset email');
    } finally {
      setSendingReset(false);
    }
  };

  const handleAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setWrongPassword(false);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (error) {
      setWrongPassword(isLogin && error instanceof FirebaseError && error.code === 'auth/wrong-password');
      console.error("Error:", error);
      alert(error instanceof Error ? error.message : "Authentication failed");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-8">
      <h2 className="text-2xl font-bold mb-4">{isLogin ? 'Login' : 'Sign Up'}</h2>
      <form onSubmit={handleAuth} className="space-y-4">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setWrongPassword(false);
          }}
          placeholder="Email"
          className="w-full p-2 border border-gray-300 rounded"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full p-2 border border-gray-300 rounded"
          required
        />
        {isLogin && wrongPassword && (
          <button
            type="button"
            onClick={handlePasswordReset}
            disabled={sendingReset}
            className="text-blue-500 hover:underline"
          >
            {sendingReset ? 'Sending email...' : 'Forgot password?'}
          </button>
        )}
        <button type="submit" className="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
          {isLogin ? 'Login' : 'Sign Up'}
        </button>
      </form>
      <p className="mt-4 text-center">
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <button onClick={() => {
          setIsLogin(!isLogin);
          setWrongPassword(false);
        }} className="text-blue-500 hover:underline">
          {isLogin ? 'Sign Up' : 'Login'}
        </button>
      </p>
    </div>
  );
};

export default Auth;
