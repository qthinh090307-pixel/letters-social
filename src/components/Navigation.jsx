import { NavLink } from "react-router-dom";

const items = [
  ["/", "Trang chủ"],
  ["/create", "Đăng bài"],
  ["/map", "Bản đồ"],
  ["/profile", "Hồ sơ"],
  ["/about", "Giới thiệu"],
];

function Navigation() {
  return (
    <nav className="route-nav" aria-label="Điều hướng chính">
      {items.map(([to, label]) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) => `route-nav-link${isActive ? " active" : ""}`}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default Navigation;
