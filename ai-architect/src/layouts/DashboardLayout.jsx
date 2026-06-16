import Sidebar from "../components/Sidebar";

const DashboardLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-[#F4F1EA]">
      <Sidebar />

      <main className="flex-1 px-10 py-8">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;