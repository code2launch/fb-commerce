import LoginPage from "@/app/Components/Auth/LoginPage";
import Navbar from "@/components/Navbar";

export default function Page() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-16">
        <LoginPage />
      </div>
    </div>
  );
}
