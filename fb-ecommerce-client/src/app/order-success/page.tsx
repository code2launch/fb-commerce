import { Suspense } from "react";
import OrderSuccessPage from "@/app/Components/OrderSuccess/OrderSuccessPage";
import Navbar from "@/components/Navbar";

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-16">
        <Suspense>
          <OrderSuccessPage />
        </Suspense>
      </div>
    </div>
  );
}
