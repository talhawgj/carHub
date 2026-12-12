'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getSupabaseClient } from './supabase';
import type { Profile, UserRole } from '@/types';
import type { Session, User as SupabaseAuthUser } from '@supabase/supabase-js';

export interface AppUser {
  id: string;
  email?: string;
  phone?: string;
  role: UserRole;
  name: string;
  city?: string;
  avatar_url?: string;
  is_verified: boolean;
  user_metadata?: Record<string, unknown>;
}

interface AuthContextType {
  user: AppUser | null;
  profile: Profile | null;
  loading: boolean;
  isAdmin: boolean;
  isInspector: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, fullName: string, role?: UserRole) => Promise<void>;
  sendPhoneOtp: (phone: string) => Promise<void>;
  verifyPhoneOtp: (phone: string, token: string) => Promise<void>;
  signUp: (phone: string, fullName: string, cnic: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (authUser: SupabaseAuthUser): Promise<Profile | null> => {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (!error && data) {
        return data as Profile;
      }

      // If no profile exists yet, return default profile based on metadata
      const fallbackRole: UserRole = 'buyer';
      
      const newProfile: Profile = {
        id: authUser.id,
        email: authUser.email,
        phone: authUser.phone || authUser.user_metadata?.phone,
        name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || 'User',
        city: authUser.user_metadata?.city || 'Lahore',
        role: fallbackRole,
        is_verified: Boolean(authUser.user_metadata?.is_verified),
        created_at: authUser.created_at,
      };

      // Profile rows are created by the handle_new_user DB trigger, not the client.
      return newProfile;
    } catch {
      return null;
    }
  }, []);

  const syncUserState = useCallback(async (authUser: SupabaseAuthUser | null) => {
    if (!authUser) {
      setUser(null);
      setProfile(null);
      return;
    }

    const userProfile = await fetchProfile(authUser);
    const role: UserRole = userProfile?.role || 
      'buyer';

    const appUser: AppUser = {
      id: authUser.id,
      email: authUser.email || userProfile?.email,
      phone: authUser.phone || userProfile?.phone,
      name: userProfile?.name || authUser.user_metadata?.full_name || 'User',
      city: userProfile?.city,
      avatar_url: userProfile?.avatar_url,
      role,
      is_verified: userProfile?.is_verified || false,
      user_metadata: authUser.user_metadata,
    };

    setUser(appUser);
    setProfile(userProfile);
  }, [fetchProfile]);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data: { session } } = await supabase.auth.getSession();
        await syncUserState(session?.user || null);
      } catch (err) {
        console.error('Session check error:', err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    const supabase = getSupabaseClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event: string, session: Session | null) => {
        await syncUserState(session?.user || null);
        setLoading(false);
      }
    );

    return () => subscription?.unsubscribe();
  }, [syncUserState]);

  const refreshProfile = async () => {
    const supabase = getSupabaseClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser) {
      await syncUserState(authUser);
    }
  };

  const signIn = async (email: string, password: string) => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    await syncUserState(data.user);
  };

  const signUpWithEmail = async (
    email: string,
    password: string,
    fullName: string,
    role: UserRole = 'buyer'
  ) => {
    const safeRole: UserRole = role === 'seller' || role === 'dealer' ? role : 'buyer';
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: safeRole,
        },
      },
    });
    if (error) throw error;

    if (data.user) {
      // The profile row is created by the handle_new_user trigger.
      await syncUserState(data.user);
    }
  };

  const sendPhoneOtp = async (phone: string) => {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signInWithOtp({ phone });
    if (error) throw error;
  };

  const verifyPhoneOtp = async (phone: string, token: string) => {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });
    if (error) throw error;
    if (data.user) {
      await syncUserState(data.user);
    }
  };

  const signUp = async (phone: string, fullName: string, cnic: string) => {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signInWithOtp({
      phone,
      options: {
        data: {
          full_name: fullName,
          cnic_hash: cnic,
          role: 'buyer',
        },
      },
    });
    if (error) throw error;
  };

  const signOut = async () => {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setProfile(null);
  };

  const isAdmin = user?.role === 'admin';
  const isInspector = user?.role === 'inspector' || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAdmin,
        isInspector,
        signIn,
        signInWithEmail: signIn,
        signUpWithEmail,
        sendPhoneOtp,
        verifyPhoneOtp,
        signUp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
