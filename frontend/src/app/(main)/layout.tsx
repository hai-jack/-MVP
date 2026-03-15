import React from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

import BottomNav from "@/components/layout/BottomNav";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col pb-16 md:pb-0"> {/* Mobile Bottom Nav Buffer */}
      <Header />
      <main className="flex-1 w-full">
        {children}
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
