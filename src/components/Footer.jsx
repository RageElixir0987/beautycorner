import React from "react";
import {
  FaFacebook,
  FaInstagram,
  FaTiktok,
} from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import logo from "../assets/logo.png";

const Footer = () => {
  const navigate = useNavigate();
  const { user } = useSelector((store) => store.user);

  const handleOrderTrackingClick = (e) => {
    e.preventDefault();
    if (user?._id) {
      navigate({
        pathname: `/profile/${user._id}`,
        search: "?tab=orders",
      });
    } else {
      navigate("/login");
    }
  };

  return (
    <footer className="bg-gray-900 text-white py-7">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand Information */}
        <div>
          <Link to="/">
            <img
              src={logo}
              alt="Beauty Corner Logo"
              className="w-20 mb-2"
            />
          </Link>

          <p className="text-xs leading-5">
            Get your favorite products at the best prices.
          </p>
          <p className="text-xs leading-5 mt-2">
            123 Beauty Corner, Pakistan, 47300
          </p>
          <p className="text-xs leading-5">
            Email: beautycornersupport@gmail.com
          </p>
          <p className="text-xs leading-5">
            Phone: +92 (337) 209-7747
          </p>
        </div>

        {/* Customer Service */}
        <div>
          <h3 className="text-sm font-semibold mb-3">
            Customer Service
          </h3>
          <ul className="text-xs space-y-2">
            <li><Link className="hover:text-pink-400 transition cursor-pointer"
             to="https://wa.me/923372097747">Contact Us</Link></li>
            <li><Link className="hover:text-pink-400 transition cursor-pointer"
             to="/shipping">Shipping & Returns</Link></li>
            <li>
              <a
                href={user?._id ? `/profile/${user._id}?tab=orders` : "/login"}
                onClick={handleOrderTrackingClick}
                className="hover:text-pink-400 transition cursor-pointer"
              >
                Order Tracking
              </a>
            </li>
          </ul>
        </div>

        {/* Social Media */}
        <div>
          <h3 className="text-sm font-semibold mb-3">
            Follow Us
          </h3>
          <div className="flex items-center gap-3 text-sm">
            <a href="https://www.facebook.com/share/18ySeaCxHW/" aria-label="Facebook"><FaFacebook /></a>
            <a href="https://www.instagram.com/beautycornerspk?knvt=b3FsbjR5eWYzdm43" aria-label="Instagram"><FaInstagram /></a>
            <a href="https://vm.tiktok.com/ZS95dFG8rF9go-D0RZN/" aria-label="TikTok"><FaTiktok /></a>
          </div>
        </div>

        {/* Newsletter */}
        <div>
          <h3 className="text-sm font-semibold mb-2">
            Stay in the Loop
          </h3>
          <p className="text-xs leading-5">
            Subscribe to get special offers, free giveaways, and more.
          </p>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex gap-2 mt-3"
          >
            <input
              type="email"
              placeholder="Your email address"
              aria-label="Your email address"
              className="min-w-0 flex-1 w-full px-3 py-2 rounded text-xs bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500"
              required
            />
            <button
              type="submit"
              className="bg-pink-600 text-white px-3 py-2 rounded text-xs hover:bg-pink-700"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Copyright */}
      <div className="mt-6 border-t border-gray-700 pt-4 text-center text-xs text-gray-400">
        <p>
          &copy; {new Date().getFullYear()}{" "}
          <span className="text-pink-500">Beauty Corner</span>.
          All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
