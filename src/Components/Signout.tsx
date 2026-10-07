import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function Signout() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleSignOut = () => {
    try {
      logout();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <button className="btn-sm btn-secondary" onClick={handleSignOut}>
      Sign out
    </button>
  );
}
