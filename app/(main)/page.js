"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRight,
  ShieldCheck,
  Zap,
  Users,
  Wallet,
  Smartphone,
  QrCode,
  Globe,
  Mail,
  MessageCircle,
  UserRound,
  IndianRupee,
  Send,
  CheckCircle2,
} from "lucide-react";

import Link from "next/link";

/* =========================================================
   FAQ DATA
========================================================= */

const faqs = [
  {
    question: "What is Payly?",
    answer:
      "Payly is a simple payment platform designed to make sending and requesting money between people quick and straightforward.",
  },
  {
    question: "How do I send money?",
    answer:
      "Choose the person you want to pay, enter the amount, review the payment details, and confirm the transfer.",
  },
  {
    question: "Can I request money from someone?",
    answer:
      "Yes. You can request a payment from another person and keep track of the amount that needs to be paid.",
  },
  {
    question: "How long does a transfer take?",
    answer:
      "Transfer times can vary depending on the payment method and banking network being used.",
  },
  {
    question: "Is my money secure?",
    answer:
      "Payly is designed with security in mind. Your account and payment information should always be protected using appropriate security measures.",
  },
  {
    question: "Can I use Payly on my phone?",
    answer:
      "Yes. Payly is designed to provide a simple and responsive experience across phones, tablets, and desktop devices.",
  },
  {
    question: "What should I do if I have a problem with a payment?",
    answer:
      "Check your payment details first. If you still need help, contact the Payly support team for assistance.",
  },
  {
    question: "How can I contact Payly?",
    answer:
      "You can contact the Payly support team through the support or contact options provided on the website.",
  },
];


/* =========================================================
   HOME
========================================================= */

const Home = () => {
  useEffect(() => {
    document.title = "Payly - Simple Payments";
  }, []);
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <main className="min-h-screen bg-[#f5f7f6] text-gray-900">

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="pt-28 pb-20 px-5 sm:px-8 overflow-hidden">

        <div className="max-w-7xl mx-auto">

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* ================= LEFT ================= */}

            <div>

              {/* Badge */}

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100">

                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />

                <span className="text-sm font-medium text-emerald-700">
                  Simple. Fast. Secure.
                </span>

              </div>


              {/* Heading */}

              <h1 className="mt-7 text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight">

                Money moves

                <br />

                <span className="text-emerald-500">
                  better with Payly.
                </span>

              </h1>


              {/* Description */}

              <p className="mt-6 max-w-xl text-lg text-gray-500 leading-8">

                Send and receive money from friends, family, and people
                you trust. Fast transfers, simple requests, and everything
                you need in one place.

              </p>


              {/* CTA */}

              <div className="flex flex-wrap gap-4 mt-9">

                <Link
                  href="/signin"
                  className="
                    flex
                    items-center
                    gap-2
                    px-7
                    py-3.5
                    rounded-full
                    bg-[#0b0f0d]
                    text-white
                    font-semibold
                    hover:bg-emerald-500
                    hover:-translate-y-0.5
                    transition-all
                  "
                >
                  Get Started

                  <ArrowUpRight size={18} />

                </Link>


                <Link
                  href="/signup"
                  className="
                    flex
                    items-center
                    gap-2
                    px-7
                    py-3.5
                    rounded-full
                    bg-white
                    border
                    border-gray-200
                    font-semibold
                    hover:border-emerald-400
                    hover:text-emerald-600
                    hover:-translate-y-0.5
                    transition-all
                  "
                >
                  Create an account

                  <ArrowRight size={18} />

                </Link>

              </div>


              {/* Trust Indicators */}

              <div className="flex flex-wrap items-center gap-6 mt-10">

                <div className="flex items-center gap-2">

                  <ShieldCheck
                    size={18}
                    className="text-emerald-500"
                  />

                  <span className="text-sm text-gray-500">
                    Secure payments
                  </span>

                </div>


                <div className="flex items-center gap-2">

                  <Zap
                    size={18}
                    className="text-emerald-500"
                  />

                  <span className="text-sm text-gray-500">
                    Fast transfers
                  </span>

                </div>


                <div className="flex items-center gap-2">

                  <Users
                    size={18}
                    className="text-emerald-500"
                  />

                  <span className="text-sm text-gray-500">
                    Made for everyone
                  </span>

                </div>

              </div>

            </div>


            {/* =================================================
                RIGHT HERO VISUAL
            ================================================= */}

            <div className="relative flex justify-center lg:justify-end">

              {/* Ambient Glow */}

              <div
                className="
                  absolute
                  -top-20
                  -right-10
                  w-80
                  h-80
                  bg-emerald-300
                  rounded-full
                  blur-3xl
                  opacity-25
                "
              />


              <div
                className="
                  absolute
                  -bottom-10
                  -left-10
                  w-60
                  h-60
                  bg-emerald-200
                  rounded-full
                  blur-3xl
                  opacity-20
                "
              />


              <div
                className="
                  relative
                  w-full
                  max-w-[540px]
                  min-h-[500px]
                "
              >

                {/* Background Grid */}

                <div
                  className="
                    absolute
                    inset-4
                    rounded-[2.5rem]
                    opacity-60
                  "
                  style={{
                    backgroundImage:
                      "linear-gradient(rgba(16,185,129,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.08) 1px, transparent 1px)",
                    backgroundSize: "34px 34px",
                  }}
                />


                {/* Decorative Circle */}

                <div
                  className="
                    absolute
                    top-12
                    right-16
                    w-20
                    h-20
                    border
                    border-emerald-200
                    rounded-full
                    opacity-60
                  "
                />


                <div
                  className="
                    absolute
                    bottom-20
                    left-10
                    w-12
                    h-12
                    bg-emerald-100
                    rounded-full
                    opacity-70
                  "
                />


                {/* MAIN PAYMENT CARD */}

                <div
                  className="
                    absolute
                    left-1/2
                    top-1/2
                    -translate-x-1/2
                    -translate-y-1/2
                    w-[84%]
                    sm:w-[72%]
                    rounded-[2rem]
                    bg-[#0b0f0d]
                    p-6
                    sm:p-7
                    shadow-[0_30px_80px_rgba(11,15,13,0.25)]
                    border
                    border-white/10
                    z-10
                  "
                >

                  {/* Card Header */}

                  <div className="flex items-center justify-between">

                    <div>

                      <p
                        className="
                          text-xs
                          text-gray-500
                          tracking-[0.25em]
                          font-medium
                        "
                      >
                        PAYLY
                      </p>


                      <p
                        className="
                          mt-2
                          text-white
                          text-2xl
                          font-semibold
                        "
                      >
                        Simple payments.
                      </p>


                      <p
                        className="
                          mt-1
                          text-gray-500
                          text-sm
                        "
                      >
                        Made effortless.
                      </p>

                    </div>


                    <div
                      className="
                        w-12
                        h-12
                        rounded-2xl
                        bg-emerald-400
                        flex
                        items-center
                        justify-center
                        shadow-lg
                        shadow-emerald-400/20
                      "
                    >

                      <Wallet
                        size={22}
                        className="text-black"
                      />

                    </div>

                  </div>


                  {/* Send Money */}

                  <div
                    className="
                      mt-8
                      rounded-2xl
                      bg-white/[0.05]
                      border
                      border-white/[0.07]
                      p-4
                      hover:bg-white/[0.08]
                      transition
                    "
                  >

                    <div className="flex items-center justify-between">

                      <div className="flex items-center gap-3">

                        <div
                          className="
                            w-10
                            h-10
                            rounded-full
                            bg-emerald-400/15
                            flex
                            items-center
                            justify-center
                          "
                        >

                          <ArrowUpRight
                            size={18}
                            className="text-emerald-400"
                          />

                        </div>


                        <div>

                          <p className="text-white text-sm font-medium">
                            Send money
                          </p>

                          <p className="text-gray-500 text-xs mt-0.5">
                            Fast & effortless
                          </p>

                        </div>

                      </div>


                      <span className="text-emerald-400 text-sm font-semibold">
                        Instant
                      </span>

                    </div>

                  </div>


                  {/* Request Money */}

                  <div
                    className="
                      mt-3
                      rounded-2xl
                      bg-white/[0.035]
                      border
                      border-white/[0.06]
                      p-4
                      hover:bg-white/[0.07]
                      transition
                    "
                  >

                    <div className="flex items-center gap-3">

                      <div
                        className="
                          w-10
                          h-10
                          rounded-full
                          bg-emerald-400/10
                          flex
                          items-center
                          justify-center
                        "
                      >

                        <ArrowDownLeft
                          size={18}
                          className="text-emerald-300"
                        />

                      </div>


                      <div>

                        <p className="text-white text-sm font-medium">
                          Request money
                        </p>

                        <p className="text-gray-500 text-xs mt-0.5">
                          Keep everything organized
                        </p>

                      </div>

                    </div>

                  </div>


                  {/* Bottom Labels */}

                  <div
                    className="
                      flex
                      items-center
                      justify-between
                      mt-5
                      px-1
                    "
                  >

                    <span
                      className="
                        text-[10px]
                        text-gray-600
                        uppercase
                        tracking-wider
                      "
                    >
                      Simple
                    </span>


                    <span
                      className="
                        text-[10px]
                        text-emerald-400/70
                        uppercase
                        tracking-wider
                      "
                    >
                      Secure
                    </span>


                    <span
                      className="
                        text-[10px]
                        text-gray-600
                        uppercase
                        tracking-wider
                      "
                    >
                      Seamless
                    </span>

                  </div>

                </div>


                {/* SECURITY BADGE */}

                <div
                  className="
                    absolute
                    left-0
                    top-8
                    sm:left-2
                    rounded-2xl
                    bg-white/95
                    backdrop-blur-xl
                    border
                    border-white
                    shadow-xl
                    px-4
                    py-3
                    flex
                    items-center
                    gap-3
                    -rotate-3
                    z-20
                  "
                >

                  <div
                    className="
                      w-9
                      h-9
                      rounded-xl
                      bg-emerald-100
                      flex
                      items-center
                      justify-center
                    "
                  >

                    <ShieldCheck
                      size={18}
                      className="text-emerald-600"
                    />

                  </div>


                  <div>

                    <p className="text-xs font-semibold text-gray-900">
                      Secure by design
                    </p>

                    <p className="text-[10px] text-gray-500 mt-0.5">
                      Your payments, protected
                    </p>

                  </div>

                </div>


                {/* ACTIVE USERS BOX */}

                <div
                  className="
                    absolute
                    right-0
                    top-8
                    sm:right-2
                    rounded-2xl
                    bg-[#0b0f0d]
                    border
                    border-emerald-400/20
                    shadow-2xl
                    px-4
                    py-3
                    flex
                    items-center
                    gap-3
                    rotate-3
                    z-30
                  "
                >

                  <div
                    className="
                      w-10
                      h-10
                      rounded-xl
                      bg-emerald-400
                      flex
                      items-center
                      justify-center
                    "
                  >

                    <Users
                      size={19}
                      className="text-black"
                    />

                  </div>


                  <div>

                    <p className="text-emerald-400 text-sm font-bold">
                      2M+
                    </p>

                    <p className="text-white text-xs font-medium">
                      Active users
                    </p>

                  </div>

                </div>


                {/* SPEED BADGE */}

                <div
                  className="
                    absolute
                    right-0
                    bottom-8
                    sm:right-2
                    rounded-2xl
                    bg-white/95
                    backdrop-blur-xl
                    border
                    border-white
                    shadow-xl
                    px-4
                    py-3
                    flex
                    items-center
                    gap-3
                    rotate-3
                    z-20
                  "
                >

                  <div
                    className="
                      w-9
                      h-9
                      rounded-xl
                      bg-emerald-100
                      flex
                      items-center
                      justify-center
                    "
                  >

                    <Zap
                      size={18}
                      className="text-emerald-600"
                    />

                  </div>


                  <div>

                    <p className="text-xs font-semibold text-gray-900">
                      Made for speed
                    </p>

                    <p className="text-[10px] text-gray-500 mt-0.5">
                      Simple. Fast. Seamless.
                    </p>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          STATS
      ===================================================== */}

      <section className="px-5 sm:px-8 pb-8">

        <div
          className="
            max-w-7xl
            mx-auto
            rounded-[2rem]
            border
            border-emerald-100
            bg-white
            px-8
            py-8
            md:px-12
            grid
            grid-cols-2
            md:grid-cols-4
            gap-8
            md:gap-6
          "
        >

          <Stat value="2M+" label="Active users" />

          <Stat value="₹120Cr+" label="Moved monthly" />

          <Stat value="<10s" label="Avg. transfer time" />

          <Stat value="4.8/5" label="App store rating" />

        </div>

      </section>


      {/* =====================================================
          FEATURES
      ===================================================== */}

      <section
        id="features"
        className="py-20 px-5 sm:px-8 bg-white"
      >

        <div className="max-w-7xl mx-auto">

          <div className="max-w-2xl">

            <p
              className="
                text-emerald-500
                text-sm
                font-semibold
                uppercase
                tracking-wider
              "
            >
              Everything in one place
            </p>


            <h2 className="mt-3 text-3xl md:text-4xl font-bold">
              Built for everyday payments.
            </h2>


            <p className="mt-4 text-gray-500 leading-7">

              Whether you're splitting a bill, paying a friend, or
              collecting money, Payly keeps it simple.

            </p>

          </div>


          <div
            className="
              grid
              md:grid-cols-2
              lg:grid-cols-4
              gap-6
              mt-12
            "
          >

            <Feature
              icon={<ArrowUpRight />}
              title="Send Money"
              text="Send money to friends and family quickly and easily."
            />

            <Feature
              icon={<ArrowDownLeft />}
              title="Request Money"
              text="Request payments and keep track of who owes you."
            />

            <Feature
              icon={<ShieldCheck />}
              title="Secure Transfers"
              text="Keep your payments protected with secure transactions."
            />

            <Feature
              icon={<QrCode />}
              title="Scan & Pay"
              text="Pay in person by scanning a code — no card, no cash."
              highlight
            />

          </div>

        </div>

      </section>


      {/* =====================================================
          HOW IT WORKS
      ===================================================== */}

      <section className="py-24 px-5 sm:px-8 bg-[#f5f7f6]">

        <div className="max-w-7xl mx-auto">

          <div className="text-center max-w-2xl mx-auto">

            <p
              className="
                text-emerald-500
                text-sm
                font-semibold
                uppercase
                tracking-wider
              "
            >
              How Payly works
            </p>


            <h2 className="mt-3 text-3xl md:text-5xl font-bold">

              Three steps.

              <span className="text-emerald-500">
                {" "}One simple payment.
              </span>

            </h2>


            <p className="mt-5 text-gray-500 leading-7">

              Sending money shouldn't feel complicated. Payly keeps
              the entire process simple from start to finish.

            </p>

          </div>


          {/* Payment Flow */}

          <div
            className="
              relative
              mt-16
              grid
              md:grid-cols-3
              gap-8
            "
          >

            {/* Connecting line */}

            <div
              className="
                hidden
                md:block
                absolute
                top-[76px]
                left-[16%]
                right-[16%]
                h-[2px]
                bg-gradient-to-r
                from-emerald-200
                via-emerald-400
                to-emerald-200
              "
            />


            <PaymentStep
              number="01"
              icon={<UserRound size={25} />}
              title="Choose a person"
              text="Select the friend or family member you want to send money to."
            />


            <PaymentStep
              number="02"
              icon={<IndianRupee size={25} />}
              title="Enter the amount"
              text="Enter how much you want to send and add a note if needed."
            />


            <PaymentStep
              number="03"
              icon={<Send size={25} />}
              title="Send it"
              text="Review the details and send your payment in seconds."
            />

          </div>

        </div>

      </section>


      {/* =====================================================
          TESTIMONIAL
      ===================================================== */}

      <section className="py-20 px-5 sm:px-8 bg-white">

        <div className="max-w-3xl mx-auto text-center">

          <div
            className="
              flex
              justify-center
              gap-1
              text-emerald-400
            "
          >
            ★ ★ ★ ★ ★
          </div>


          <p
            className="
              mt-6
              text-2xl
              md:text-3xl
              font-medium
              leading-snug
              text-gray-800
            "
          >

            "Payly is the first payments app that actually feels
            effortless. Splitting rent with my roommates used to
            be a whole thing — now it's one tap."

          </p>


          <div
            className="
              mt-6
              flex
              items-center
              justify-center
              gap-3
            "
          >

            <div
              className="
                w-10
                h-10
                rounded-full
                bg-emerald-100
                flex
                items-center
                justify-center
                text-emerald-600
                font-semibold
              "
            >
              A
            </div>


            <div className="text-left">

              <p className="text-sm font-semibold text-gray-900">
                Aisha Kapoor
              </p>

              <p className="text-xs text-gray-500">
                Payly user since 2024
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          FAQ SECTION
      ===================================================== */}

      <section
        id="faq"
        className="
          scroll-mt-28
          py-23
          px-5
          sm:px-8
          bg-[#f5f7f6]
        "
      >

        <div className="max-w-5xl mx-auto">


          {/* FAQ HEADER */}

          <div className="text-center max-w-2xl mx-auto">

            <p
              className="
                text-emerald-500
                text-sm
                font-semibold
                uppercase
                tracking-wider
              "
            >
              Help & Support
            </p>


            <h2
              className="
                mt-3
                text-3xl
                md:text-5xl
                font-bold
                tracking-tight
              "
            >

              Frequently asked{" "}

              <span className="text-emerald-500">
                questions.
              </span>

            </h2>


            <p className="mt-5 text-gray-500 leading-7">

              Everything you need to know about sending money,
              requesting payments, and using Payly.

            </p>

          </div>


          {/* FAQ ACCORDION */}

          <div className="max-w-3xl mx-auto mt-12 space-y-3">

            {faqs.map((faq, index) => {

              const isOpen = openFaq === index;

              return (

                <div
                  key={faq.question}
                  className={`
                    bg-white
                    border
                    rounded-2xl
                    overflow-hidden
                    transition-all
                    ${isOpen
                      ? "border-emerald-200 shadow-sm"
                      : "border-gray-100"
                    }
                  `}
                >

                  {/* QUESTION */}

                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className="
                      w-full
                      flex
                      items-center
                      justify-between
                      gap-5
                      px-6
                      py-5
                      text-left
                    "
                  >

                    <span
                      className="
                        font-semibold
                        text-[#0b0f0d]
                      "
                    >
                      {faq.question}
                    </span>


                    {/* PLUS */}

                    <span
                      className={`
                        shrink-0
                        w-8
                        h-8
                        rounded-full
                        flex
                        items-center
                        justify-center
                        transition-all
                        ${isOpen
                          ? "bg-[#0b0f0d] text-emerald-400"
                          : "bg-[#f5f7f6] text-gray-500"
                        }
                      `}
                    >

                      <span
                        className={`
                          text-xl
                          leading-none
                          transition-transform
                          ${isOpen
                            ? "rotate-45"
                            : ""
                          }
                        `}
                      >
                        +
                      </span>

                    </span>

                  </button>


                  {/* ANSWER */}

                  <div
                    className={`
                      grid
                      transition-all
                      duration-300
                      ${isOpen
                        ? "grid-rows-[1fr]"
                        : "grid-rows-[0fr]"
                      }
                    `}
                  >

                    <div className="overflow-hidden">

                      <p
                        className="
                          px-6
                          pb-6
                          pr-16
                          text-sm
                          text-gray-500
                          leading-7
                        "
                      >
                        {faq.answer}
                      </p>

                    </div>

                  </div>

                </div>

              );

            })}

          </div>




        </div>

      </section>


      {/* =====================================================
          FOOTER CTA
      ===================================================== */}

      <section
        className="
          py-20
          px-5
          text-center
          bg-white
        "
      >

        <p className="text-emerald-500 font-semibold text-sm">
          Ready to get started?
        </p>


        <h2
          className="
            text-4xl
            md:text-5xl
            font-bold
            mt-3
          "
        >
          Move money. Stay connected.
        </h2>


        {/* CONTACT */}

        <div className="mt-3 text-center">

          <p className="text-gray-500 text-sm">
            Still need help?
          </p>


          <Link
            href="/contact"
            className="
                inline-flex
                items-center
                gap-2
                mt-8
                px-5
                py-3
                rounded-full
                bg-[#0b0f0d]
                text-white
                font-semibold
                text-sm
                hover:bg-emerald-500
                hover:-translate-y-0.5
                transition-all
              "
          >

            Contact us

            <ArrowRight size={16} />

          </Link>

        </div>

      </section>


      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        className="
          bg-[#0b0f0d]
          text-gray-400
          px-5
          sm:px-8
          pt-16
          pb-8
        "
      >

        <div className="max-w-7xl mx-auto">

          <div
            className="
              grid
              md:grid-cols-[1.4fr_1fr_1fr_1fr]
              gap-10
            "
          >

            {/* BRAND */}

            <div>

              <div className="flex items-center gap-2">

                <div
                  className="
                    w-8
                    h-8
                    rounded-lg
                    bg-emerald-400
                    flex
                    items-center
                    justify-center
                  "
                >

                  <Wallet
                    size={16}
                    className="text-black"
                  />

                </div>


                <span
                  className="
                    text-white
                    font-semibold
                    text-lg
                  "
                >
                  Payly
                </span>

              </div>


              <p
                className="
                  mt-4
                  text-sm
                  leading-6
                  max-w-xs
                "
              >

                The simplest way to send, request, and manage money
                with the people you trust.

              </p>


              <div
                className="
                  flex
                  items-center
                  gap-3
                  mt-6
                "
              >

                <SocialIcon icon={<Globe size={16} />} />

                <SocialIcon icon={<MessageCircle size={16} />} />

                <SocialIcon icon={<Mail size={16} />} />

              </div>

            </div>


            {/* PRODUCT */}

            <FooterColumn
              title="Product"
              links={[
                "Send money",
                "Request money",
                "Scan & pay",
                "Security",
              ]}
            />


            {/* COMPANY */}

            <FooterColumn
              title="Company"
              links={[
                "About us",
                "Careers",
                "Blog",
                "Press",
              ]}
            />


            {/* SUPPORT */}

            <FooterColumn
              title="Support"
              links={[
                "Help center",
                "Contact us",
                "Privacy policy",
                "Terms of service",
              ]}
            />

          </div>


          {/* Bottom */}

          <div
            className="
              mt-8
              pt-6
              border-t
              border-white/10
              flex
              flex-col
              sm:flex-row
              items-center
              justify-between
              gap-4
              text-xs
              text-gray-500
            "
          >

            <p>
              © {new Date().getFullYear()} Payly, Inc.
              All rights reserved.
            </p>


            <div
              className="
                flex
                items-center
                gap-6
              "
            >

              <Link
                href="#"
                className="hover:text-gray-300 transition-colors"
              >
                Privacy
              </Link>


              <Link
                href="#"
                className="hover:text-gray-300 transition-colors"
              >
                Terms
              </Link>


              <Link
                href="#"
                className="hover:text-gray-300 transition-colors"
              >
                Cookies
              </Link>

            </div>

          </div>

        </div>

      </footer>

    </main>
  );
};


/* =========================================================
   STAT COMPONENT
========================================================= */

const Stat = ({ value, label }) => {

  return (

    <div className="text-center md:text-left">

      <p
        className="
          text-2xl
          md:text-3xl
          font-bold
          text-gray-900
        "
      >
        {value}
      </p>


      <p
        className="
          mt-1
          text-sm
          text-gray-500
        "
      >
        {label}
      </p>

    </div>

  );

};


/* =========================================================
   PAYMENT STEP COMPONENT
========================================================= */

const PaymentStep = ({
  number,
  icon,
  title,
  text,
}) => {

  return (

    <div className="relative z-10">

      <div
        className="
          bg-white
          rounded-[2rem]
          border
          border-gray-100
          p-8
          shadow-sm
          hover:shadow-xl
          hover:-translate-y-2
          transition-all
          duration-300
        "
      >

        {/* Number + Icon */}

        <div
          className="
            flex
            items-center
            justify-between
          "
        >

          <span
            className="
              text-sm
              font-bold
              text-emerald-500
            "
          >
            STEP {number}
          </span>


          <div
            className="
              w-14
              h-14
              rounded-2xl
              bg-[#0b0f0d]
              text-emerald-400
              flex
              items-center
              justify-center
              shadow-lg
            "
          >
            {icon}
          </div>

        </div>


        {/* Title */}

        <h3
          className="
            mt-7
            text-xl
            font-bold
            text-gray-900
          "
        >
          {title}
        </h3>


        {/* Description */}

        <p
          className="
            mt-3
            text-gray-500
            leading-7
          "
        >
          {text}
        </p>


        {/* Bottom check */}

        <div
          className="
            flex
            items-center
            gap-2
            mt-6
            text-sm
            text-emerald-600
            font-medium
          "
        >

          <CheckCircle2 size={16} />

          <span>
            Easy & secure
          </span>

        </div>

      </div>

    </div>

  );

};


/* =========================================================
   FOOTER COLUMN
========================================================= */

const FooterColumn = ({
  title,
  links,
}) => {

  return (

    <div>

      <p
        className="
          text-white
          font-semibold
          text-sm
        "
      >
        {title}
      </p>


      <ul className="mt-4 space-y-3">

        {links.map((link) => (

          <li key={link}>

            <Link
              href="#"
              className="
                text-sm
                hover:text-gray-200
                transition-colors
              "
            >
              {link}
            </Link>

          </li>

        ))}

      </ul>

    </div>

  );

};


/* =========================================================
   SOCIAL ICON
========================================================= */

const SocialIcon = ({ icon }) => {

  return (

    <Link
      href="#"
      className="
        w-9
        h-9
        rounded-full
        bg-white/5
        border
        border-white/10
        flex
        items-center
        justify-center
        hover:bg-white/10
        hover:text-white
        transition-colors
      "
    >
      {icon}
    </Link>

  );

};


/* =========================================================
   FEATURE
========================================================= */

const Feature = ({
  icon,
  title,
  text,
  highlight = false,
}) => {

  return (

    <div
      className={`
        p-7
        rounded-2xl
        border
        hover:shadow-lg
        hover:-translate-y-1
        transition-all
        ${highlight
          ? "bg-[#0b0f0d] border-[#0b0f0d] text-white"
          : "bg-[#f5f7f6] border-gray-100 hover:border-emerald-200"
        }
      `}
    >

      <div
        className={`
          w-12
          h-12
          rounded-xl
          flex
          items-center
          justify-center
          ${highlight
            ? "bg-emerald-400 text-black"
            : "bg-emerald-100 text-emerald-600"
          }
        `}
      >
        {icon}
      </div>


      <h3
        className={`
          text-xl
          font-bold
          mt-5
          ${highlight
            ? "text-white"
            : "text-gray-900"
          }
        `}
      >
        {title}
      </h3>


      <p
        className={`
          mt-3
          leading-7
          ${highlight
            ? "text-gray-400"
            : "text-gray-500"
          }
        `}
      >
        {text}
      </p>

    </div>

  );

};


export default Home;