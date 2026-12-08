import SideBar from "./components/sidebar";

export default function Home() {
  return (
    <div className="p-5">
      <h1 className="w-full text-center text-lg font-semibold ">Meeting Room Booking Manager</h1>
      <div className="flex">
        <SideBar/>
      </div>
    </div>
  );
}
