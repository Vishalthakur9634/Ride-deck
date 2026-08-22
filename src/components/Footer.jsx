import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Globe } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#3B3B3B] text-[#F0E9B6] pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Column */}
          <div>
            <Link to="/" className="text-2xl font-black tracking-tight mb-6 block text-[#1F6F5F]">Ride<span className="text-[#6FCF97]">Deck</span></Link>
            <p className="text-[#F0E9B6]/60 text-sm mb-6 font-medium leading-relaxed">
              Moving people and packages, safely and sustainably with total transparency.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-[#F0E9B6]/40 hover:text-[#6FCF97] transition-colors"><Facebook className="h-5 w-5" /></a>
              <a href="#" className="text-[#F0E9B6]/40 hover:text-[#6FCF97] transition-colors"><Twitter className="h-5 w-5" /></a>
              <a href="#" className="text-[#F0E9B6]/40 hover:text-[#6FCF97] transition-colors"><Instagram className="h-5 w-5" /></a>
              <a href="#" className="text-[#F0E9B6]/40 hover:text-[#6FCF97] transition-colors"><Linkedin className="h-5 w-5" /></a>
            </div>
          </div>

          {/* Company Column */}
          <div>
            <h3 className="text-lg font-black mb-6 uppercase text-[#F0E9B6]/30 text-[10px] tracking-[0.2em]">Company</h3>
            <ul className="space-y-4 text-sm text-[#F0E9B6]/60">
              <li><Link to="/about" className="hover:text-[#6FCF97] transition-colors font-bold">About us</Link></li>
              <li><Link to="/help" className="hover:text-[#6FCF97] transition-colors font-bold">Help Center</Link></li>
              <li><Link to="/safety" className="hover:text-[#6FCF97] transition-colors font-bold">Safety Hub</Link></li>
            </ul>
          </div>

          {/* Service Column */}
          <div>
            <h3 className="text-lg font-black mb-6 uppercase text-[#F0E9B6]/30 text-[10px] tracking-[0.2em]">Services</h3>
            <ul className="space-y-4 text-sm text-[#F0E9B6]/60">
              <li><Link to="/rider-dashboard" className="hover:text-[#6FCF97] transition-colors font-bold">Rides</Link></li>
              <li><Link to="/driver-dashboard" className="hover:text-[#6FCF97] transition-colors font-bold">Drive with us</Link></li>
              <li><Link to="/intercity" className="hover:text-[#6FCF97] transition-colors font-bold">Intercity</Link></li>
            </ul>
          </div>

          {/* Legal Column */}
          <div>
            <h3 className="text-lg font-black mb-6 uppercase text-[#F0E9B6]/30 text-[10px] tracking-[0.2em]">Legal</h3>
            <ul className="space-y-4 text-sm text-[#F0E9B6]/60">
              <li><Link to="/terms" className="hover:text-[#6FCF97] transition-colors font-bold">Terms of Service</Link></li>
              <li><Link to="/privacy" className="hover:text-[#6FCF97] transition-colors font-bold">Privacy Policy</Link></li>
              <li><Link to="/help" className="hover:text-[#6FCF97] transition-colors font-bold">Support</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#F0E9B6]/10 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-[#F0E9B6]/30 text-sm mb-4 md:mb-0 font-medium">
            &copy; {new Date().getFullYear()} RideDeck Technologies Inc.
          </p>
          <div className="flex items-center space-x-6 text-sm text-[#F0E9B6]/40 font-bold">
            <div className="flex items-center hover:text-[#6FCF97] cursor-pointer transition-colors">
              <Globe className="h-4 w-4 mr-2" />
              <span>English</span>
            </div>
            <span className="hidden md:inline">|</span>
            <div className="flex items-center hover:text-[#6FCF97] cursor-pointer transition-colors">
              <span>Delhi, India</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
