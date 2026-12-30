import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Shield } from "lucide-react";
import Logo from "@/components/Logo";
import { logoutUser } from "@/store/auth/actions";
import {
  NAVBAR_ADMIN_LINK_ACTIVE,
  NAVBAR_HEADER_CLASSES,
  NAVBAR_LINK_ACTIVE,
  NAVBAR_LINK_BASE,
  NAVBAR_LINK_INACTIVE,
  NAVBAR_LOGOUT_BTN_CLASSES,
} from "./styles";

export default function Navbar() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const isAdmin = isAuthenticated && user?.role === "admin";

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/");
  };

  return (
    <header className={NAVBAR_HEADER_CLASSES}>
      <div className="flex items-center gap-5">
        <Link to={isAdmin ? "/admin" : "/"} className="flex items-center gap-2.5 select-none group">
          <Logo className="w-6 h-6 shrink-0" />
          <span className="font-semibold text-sm sm:text-base tracking-tight text-primary group-hover:text-heading transition-colors">
            AlgoMentor
          </span>
        </Link>

        <span className="hidden sm:inline-block h-4 w-px bg-border" aria-hidden="true" />

        <nav className="hidden sm:flex items-center gap-1 text-sm font-medium">
          <Link
            to="/"
            className={`${NAVBAR_LINK_BASE} ${
              location.pathname === "/" ? NAVBAR_LINK_ACTIVE : NAVBAR_LINK_INACTIVE
            }`}
          >
            Problems
          </Link>

          {isAdmin && (
            <Link
              to="/admin"
              className={`${NAVBAR_LINK_BASE} flex items-center gap-1.5 ${
                location.pathname === "/admin" || location.pathname === "/problem/create"
                  ? NAVBAR_ADMIN_LINK_ACTIVE
                  : NAVBAR_LINK_INACTIVE
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        {isAuthenticated && user ? (
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-panel border border-border text-xs text-primary">
              <div className="w-5 h-5 rounded-full bg-accent-ink text-on-accent font-semibold flex items-center justify-center text-caption">
                {(user.firstName || user.email || "U")[0].toUpperCase()}
              </div>
              <span className="hidden sm:inline font-medium max-w-[120px] truncate">
                {user.firstName || user.email}
              </span>
              {isAdmin && (
                <span className="text-2xs font-semibold text-brand bg-brand/12 border border-brand/25 px-1.5 py-0.5 rounded-full">
                  Admin
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className={NAVBAR_LOGOUT_BTN_CLASSES}
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-secondary hover:text-heading hover:bg-panel transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-accent-ink hover:bg-accent-ink-hover text-on-accent transition-colors"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
