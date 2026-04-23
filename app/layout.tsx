import "./globals.css";
import Navbar from "./components/Navbar";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex flex-col min-h-screen bg-gray-100">
        <Navbar />

        {/* Page Content */}
        <main className="flex-1">{children}</main>

        {/* FOOTER */}
        <footer className="py-4 mt-10 text-center text-white bg-black">
          © 2026 Golf Charity Platform. All rights reserved.
        </footer>
      </body>
    </html>
  );
}