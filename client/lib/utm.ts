"use client";

export interface UtmData {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  landingPage: string;
}

export function captureUtmData(): UtmData {
  if (typeof window === "undefined") {
    return { utmSource: "", utmMedium: "", utmCampaign: "", landingPage: "" };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    utmSource: params.get("utm_source") || sessionStorage.getItem("tl_utm_source") || "",
    utmMedium: params.get("utm_medium") || sessionStorage.getItem("tl_utm_medium") || "",
    utmCampaign: params.get("utm_campaign") || sessionStorage.getItem("tl_utm_campaign") || "",
    landingPage: window.location.pathname + window.location.search,
  };
}

export function persistUtmData(): void {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  const src = params.get("utm_source");
  const med = params.get("utm_medium");
  const camp = params.get("utm_campaign");
  if (src) sessionStorage.setItem("tl_utm_source", src);
  if (med) sessionStorage.setItem("tl_utm_medium", med);
  if (camp) sessionStorage.setItem("tl_utm_campaign", camp);
}
