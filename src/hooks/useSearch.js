import {useState,useMemo} from 'react';
import {filterArticles} from '../lib/model.js';
export function useSearch(initialArticles,initialQuery=''){const [searchQuery,setSearchQuery]=useState(initialQuery);const filteredArticles=useMemo(()=>filterArticles(initialArticles,searchQuery),[initialArticles,searchQuery]);return {searchQuery,setSearchQuery,filteredArticles};}
