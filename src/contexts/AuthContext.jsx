import { createContext,useContext,useState } from 'react';
const AuthContext=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(null);const login=()=>setUser({name:'Tech Taro'});const logout=()=>setUser(null);return <AuthContext.Provider value={{user,login,logout}}>{children}</AuthContext.Provider>;}
export function useAuth(){const ctx=useContext(AuthContext);if(!ctx)throw new Error('AuthProvider is required');return ctx;}
