import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../services/api";

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState({
    siteName: "SomalilandExam",
    tagline: "Learn • Practice • Achieve",
    logoUrl: "",
    heroTitle: "Your Learning, Your Success.",
    heroDescription: "Find books, past papers and exams to help you prepare for your future.",
    exploreBtnText: "Explore Books",
    exploreBtnLink: "/books",
    examsBtnText: "Past Exams",
    examsBtnLink: "/exams",
    copyrightText: "© 2026 SomalilandExam. All rights reserved.",
  });
  const [footerLinks, setFooterLinks] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshSite = useCallback(async () => {
    try {
      const [sRes, fRes] = await Promise.all([api.get("/settings"), api.get("/footer-links")]);
      setSettings(sRes.data);
      setFooterLinks(fRes.data);
    } catch {
      // Keep defaults on initial boot if DB is empty
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  return (
    <SiteContext.Provider value={{ settings, footerLinks, loading, refreshSite }}>
      {children}
    </SiteContext.Provider>
  );
}

export const useSite = () => useContext(SiteContext);