import React,{createContext,useContext,useEffect,useState} from 'react';
import {translateUi} from './locale.js';
const LanguageContext=createContext({language:'en',setLanguage:()=>{},trUi:x=>x});
export function LanguageProvider({children}){const [language,setLanguage]=useState(()=>{try{return localStorage.getItem('jobbi-web-language')==='es'?'es':'en'}catch{return 'en'}});useEffect(()=>{document.documentElement.lang=language;try{localStorage.setItem('jobbi-web-language',language)}catch{}},[language]);return <LanguageContext.Provider value={{language,setLanguage,trUi:x=>translateUi(language,x)}}>{children}</LanguageContext.Provider>}
export const useLanguage=()=>useContext(LanguageContext);
export function LanguageToggle(){const {language,setLanguage}=useLanguage();return <button type="button" className="ghost-button" aria-label={language==='en'?'Switch to Spanish (partial translation)':'Cambiar a inglés'} onClick={()=>setLanguage(language==='en'?'es':'en')}>{language==='en'?'Español (beta)':'English'}</button>}
