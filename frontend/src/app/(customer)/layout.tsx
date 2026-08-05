import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { CustomerGuard } from "@/components/auth/CustomerGuard";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CustomerGuard>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="grow py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          {children}
        </main>
        <Footer />
      </div>
    </CustomerGuard>
  );
}
