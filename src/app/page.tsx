import React from 'react';
import HeroSection from './components/Hero';
import FeaturesSection from './components/features-section';
import ContactSection from './components/contact-section';
import RecentDonationRequests from './components/recent-donation-requests';

const Homepage = () => {
  return (
    <div>
      <HeroSection />
      <RecentDonationRequests/>
      <FeaturesSection/>
      <ContactSection/>
    </div>
  );
};

export default Homepage;