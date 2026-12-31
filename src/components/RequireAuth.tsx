import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

type RequireAuthProps = {
  children: React.ReactElement;
  roles?: ("admin" | "user")[];
};

const RequireAuth = ({ children, roles }: RequireAuthProps) => {
  const { isAuthenticated, role, initialized } = useAuth();
  const location = useLocation();

  // Wait until auth initializes to avoid false redirects
  if (!initialized) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  if (roles && (!role || !roles.includes(role))) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default RequireAuth;


