import {createContext,useContext,useState,useRef,useCallback} from 'react';
const Context=createContext(null);
export function AppProvider({children}){const [view,setView]=useState({query:'',sort:'new',scroll:0});const [notice,setNotice]=useState('');const leaveGuard=useRef(null);const ratingLocks=useRef(new Set());const resetView=useCallback(()=>setView({query:'',sort:'new',scroll:0}),[]);return <Context.Provider value={{view,setView,notice,setNotice,leaveGuard,ratingLocks,resetView}}>{children}</Context.Provider>;}
export const useApp=()=>useContext(Context);
