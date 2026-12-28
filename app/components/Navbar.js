"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Wallet,
  LogOut,
} from "lucide-react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";

const Navbar = () => {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  const [activeSection, setActiveSection] = useState("home");

  const username =
    session?.user?.name ||
    session?.user?.email?.split("@")[0] ||
    "there";


  /* =====================================================
     DETECT ACTIVE SECTION WHILE SCROLLING
  ===================================================== */

  const isActive = (href) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const authenticatedNavClass = (href) => `
  px-4
  py-2
  rounded-xl
  text-sm
  font-medium
  border
  transition-all
  duration-200
  ${isActive(href)
      ? "bg-white/10 text-white border border-white/5"
      : "text-gray-400 border-transparent hover:text-white hover:bg-white/5"
    }`;
  useEffect(() => {
    if (pathname !== "/") {
      return;
    }

    const handleScroll = () => {
      const features = document.getElementById("features");
      const faq = document.getElementById("faq");

      const scrollPosition = window.scrollY + 180;

      if (faq && scrollPosition >= faq.offsetTop) {
        setActiveSection("faq");
      } else if (
        features &&
        scrollPosition >= features.offsetTop
      ) {
        setActiveSection("features");
      } else {
        setActiveSection("home");
      }
    };


    const handleHashChange = () => {
      if (window.location.hash === "#features") {
        setActiveSection("features");
      } else if (window.location.hash === "#faq") {
        setActiveSection("faq");
      } else {
        setActiveSection("home");
      };
    };


    window.addEventListener("scroll", handleScroll);
    window.addEventListener("hashchange", handleHashChange);

    handleScroll();
    handleHashChange();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [pathname]);


  /* =====================================================
     NAVIGATION CLICK
  ===================================================== */

  const handleNavigation = (section) => {
    setActiveSection(section);
  };


  /* =====================================================
     NAV ITEM CLASS
  ===================================================== */

  const navItemClass = (section) => `
    px-4
    py-2
    rounded-xl
    text-sm
    font-medium
    transition-all
    duration-200
    ${activeSection === section
      ? "bg-white/10 text-white border border-white/5"
      : "text-gray-400 border border-transparent hover:text-white hover:bg-white/5"
    }
  `;


  return (
    <nav className="fixed top-0 left-0 w-full z-50 px-4 sm:px-6 pt-5">

      <div className="max-w-7xl mx-auto">

        <div
          className="
            flex
            items-center
            justify-between
            h-[68px]
            px-4
            sm:px-6
            rounded-2xl
            bg-[#0b0f0d]/90
            backdrop-blur-xl
            border
            border-white/10
            shadow-[0_15px_50px_rgba(0,0,0,0.20)]
          "
        >

          {/* =================================================
              LOGO
          ================================================= */}

          <Link
            href="/"
            onClick={() => handleNavigation("home")}
            className="flex items-center gap-3 group"
          >

            <div
              className="
                w-10
                h-10
                rounded-xl
                bg-gradient-to-br
                from-emerald-400
                to-green-600
                flex
                items-center
                justify-center
                shadow-lg
                shadow-emerald-500/20
                group-hover:scale-105
                transition
              "
            >

              <Wallet
                size={20}
                className="text-white"
              />

            </div>


            <div>

              <h1
                className="
                  text-white
                  font-bold
                  text-lg
                  tracking-tight
                "
              >
                Pay<span className="text-emerald-400">ly</span>
              </h1>


              <p
                className="
                  hidden
                  sm:block
                  text-[10px]
                  text-gray-500
                  uppercase
                  tracking-widest
                "
              >
                Move money simply
              </p>

            </div>

          </Link>


          {/* =================================================
              BEFORE LOGIN
          ================================================= */}

          {!session && (

            <div className="hidden md:flex items-center gap-1">

              {/* HOME */}

              <Link
                href="/"
                onClick={() => handleNavigation("home")}
                className={navItemClass("home")}
              >
                Home
              </Link>


              {/* FEATURES */}

              <Link
                href="/#features"
                onClick={() => handleNavigation("features")}
                className={navItemClass("features")}
              >
                Features
              </Link>


              {/* FAQ */}

              <Link
                href="/#faq"
                onClick={() => handleNavigation("faq")}
                className={navItemClass("faq")}
              >
                FAQ
              </Link>

            </div>

          )}


          {/* =================================================
              AFTER LOGIN
          ================================================= */}

          {session && (

            <div className="hidden lg:flex items-center gap-1">

              {/* DASHBOARD */}

              <Link
                href="/dashboard"
                className={authenticatedNavClass("/dashboard")}
              >
                Dashboard
              </Link>


              {/* SEND MONEY */}

              <Link
                href="/send"
                className={authenticatedNavClass("/send")}
              >
                Send Money
              </Link>


              {/* REQUEST MONEY */}

              <Link
                href="/wallet"
                className={authenticatedNavClass("/wallet")}
              >
                Wallet
              </Link>


              {/* TRANSACTIONS */}

              <Link
                href="/scan"
                className={authenticatedNavClass("/scan")}
              >
                Scan & Pay
              </Link>

            </div>

          )}


          {/* =================================================
              RIGHT SIDE
          ================================================= */}

          <div className="flex items-center gap-2 sm:gap-3">


            {/* =================================================
                BEFORE LOGIN
            ================================================= */}

            {!session && (

              <>

                {/* SIGN IN */}

                <Link
                  href="/signin"
                  className="
                    hidden
                    sm:flex
                    items-center
                    justify-center
                    px-4
                    py-2.5
                    rounded-xl
                    border
                    border-white/10
                    bg-white/5
                    text-white
                    text-sm
                    font-medium
                    hover:bg-white/10
                    transition
                  "
                >
                  Sign In
                </Link>


                {/* CREATE ACCOUNT */}

                <Link
                  href="/signup"
                  className="
                    flex
                    items-center
                    justify-center
                    gap-2
                    px-4
                    sm:px-5
                    py-2.5
                    rounded-xl
                    bg-emerald-400
                    text-black
                    text-sm
                    font-semibold
                    shadow-lg
                    shadow-emerald-500/20
                    hover:bg-emerald-300
                    hover:-translate-y-0.5
                    transition-all
                  "
                >

                  Create account

                  <ArrowUpRight size={16} />

                </Link>

              </>

            )}


            {/* =================================================
                AFTER LOGIN
            ================================================= */}

            {session && (

              <>

                {/* USER NAME */}

                <div className="hidden sm:block text-right mr-2">

                  <p className="text-[11px] text-gray-500">
                    Welcome back
                  </p>


                  <p className="text-sm font-semibold text-white">
                    {username}
                  </p>

                </div>


                {/* SIGN OUT */}

                <button
                  onClick={() =>
                    signOut({
                      callbackUrl: "/",
                    })
                  }
                  className="
                    hidden
                    sm:flex
                    items-center
                    gap-2
                    px-4
                    py-2.5
                    rounded-xl
                    border
                    border-white/10
                    bg-white/5
                    text-white
                    text-sm
                    font-medium
                    hover:bg-red-500/10
                    hover:border-red-400/30
                    hover:text-red-300
                    transition
                  "
                >

                  <LogOut size={16} />

                  Sign Out

                </button>


                {/* SEND MONEY */}

                <Link
                  href="/profile/edit"
                  className="
                    group
                    flex
                    items-center
                    gap-2
                    px-4
                    sm:px-5
                    py-2.5
                    rounded-xl
                    bg-emerald-400
                    text-black
                    text-sm
                    font-semibold
                    shadow-lg
                    shadow-emerald-500/20
                    hover:bg-emerald-300
                    hover:-translate-y-0.5
                    transition-all
                  "
                >

                  Profile

                  <ArrowUpRight
                    size={16}
                    className="
                      group-hover:translate-x-0.5
                      group-hover:-translate-y-0.5
                      transition
                    "
                  />

                </Link>

              </>

            )}

          </div>

        </div>

      </div>

    </nav>
  );
};

export default Navbar;