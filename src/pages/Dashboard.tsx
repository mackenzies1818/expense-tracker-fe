import Expenses from "../components/Expenses";
import Signout from "../components/Signout";

export default function Dashboard() {
  return (
    <div className="bg-mauve-800">
      <div className="grid grid-cols-3 items-center px-4 py-3 sm:px-8">
        <div />
        <h1 className="text-center">Welcome</h1>
        <div className="flex justify-end">
          <Signout />
        </div>
      </div>
      <Expenses />
    </div>
  );
}
