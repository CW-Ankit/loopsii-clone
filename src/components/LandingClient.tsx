"use client";

import React from "react";
import "./landing/loopsii-landing.css";
import { LandingNav } from "./landing/LandingNav";
import { HeroSection } from "./landing/HeroSection";
import { IntroAndDistraction } from "./landing/IntroAndDistraction";
import { AppDemoSection } from "./landing/AppDemoSection";
import { StackSection } from "./landing/StackSection";
import { HighlightsAndFolders } from "./landing/HighlightsAndFolders";
import { FeaturesAndTestimonials } from "./landing/FeaturesAndTestimonials";
import { PricingRoadmapWaitlistFaqOutro } from "./landing/PricingRoadmapWaitlistFaqOutro";
import { LandingOverlays } from "./landing/LandingOverlays";

export function LandingClient() {
  return (
    <div className="lp-root">
      <LandingOverlays />
      <LandingNav />
      <main>
        <HeroSection />
        <IntroAndDistraction />
        <AppDemoSection />
        <StackSection />
        <HighlightsAndFolders />
        <FeaturesAndTestimonials />
        <PricingRoadmapWaitlistFaqOutro />
      </main>
    </div>
  );
}
