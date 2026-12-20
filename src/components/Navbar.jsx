/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiBookOpen, FiCalendar, FiChevronUp, FiGrid, FiHelpCircle, FiKey, FiLogOut, FiMessageCircle, FiUsers } from 'react-icons/fi';
import { logoutUser } from '../features/authSlice';
import ChangePasswordDialog from './UpdatePasswordmenu.jsx';
import { Avatar } from './ui';
import Logo from './Logo';
import Nest from './Nest';

const linksFor = (role) => [
  { to: '/dashboard', label: 'Home', icon: FiGrid },
  role === 'Client'
    ? { to: '/emotions', label: 'Journal', icon: FiBookOpen }
    : { to: '/emotionsofClient', label: 'Client journals', short: 'Journals', icon: FiBookOpen },
  { to: '/sessions', label: 'Sessions', icon: FiCalendar },
  { to: '/messages', label: 'Messages', icon: FiMessageCircle },
  { to: '/therapist', label: 'Therapists', icon: FiUsers },
];

// Detail pages keep their parent section highlighted.
const PARENTS = [
  [/^\/emotion\//, '/emotions'],
  [/^\/ClientNotes\//, '/emotionsofClient'],
  [/^\/ChatSessions\//, '/messages'],
];

function AccountMenu({ user, placement, onChangePassword, children, buttonClass }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => setOpen(false), [pathname]);

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/');
  };

  const item = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm';

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)} className={buttonClass} aria-haspopup="menu" aria-expanded={open} aria-label={`Account menu for ${user.name}`}>
        {children}
      </button>
      {open && (
        <div role="menu" className={`card absolute z-50 w-60 animate-scale-in p-1.5 shadow-lift ${placement}`}>
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-stone-900">{user.name}</p>
            <p className="truncate text-[13px] text-stone-500">{user.email}</p>
          </div>
          <div className="my-1 h-px bg-stone-100" />
          <Link role="menuitem" to="/UserManual" className={`${item} text-stone-700 hover:bg-stone-100`}>
            <FiHelpCircle className="h-4 w-4" aria-hidden="true" /> Help
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              setOpen(false);
              onChangePassword();
            }}
            className={`${item} text-stone-700 hover:bg-stone-100`}
          >
            <FiKey className="h-4 w-4" aria-hidden="true" /> Change password
          </button>
          <button role="menuitem" type="button" onClick={handleLogout} className={`${item} text-rose-700 hover:bg-rose-50`}>
            <FiLogOut className="h-4 w-4" aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

// Sidebar on large screens; top bar plus bottom tabs on small ones.
function Navbar() {
  const user = useSelector((state) => state.auth.user);
  const { pathname } = useLocation();
  const [passwordOpen, setPasswordOpen] = useState(false);

  if (!user) return null;

  const links = linksFor(user.role);
  const parent = PARENTS.find(([pattern]) => pattern.test(pathname))?.[1];
  const isCurrent = (to, isActive) => isActive || parent === to;

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-brand-950 text-brand-100 lg:flex">
        {/* Clipped in its own box so the account menu can still overflow the sidebar. */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <Nest className="absolute -bottom-2 -left-16 w-96 max-w-none text-brand-500 opacity-40" bowl="#12312d" />
        </div>
        <Link to="/dashboard" className="relative px-6 pb-8 pt-7" aria-label="Neuro Nest home">
          <Logo light />
        </Link>
        <nav className="relative flex-1 space-y-1 overflow-y-auto px-3" aria-label="Main">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-3 text-[15px] font-medium transition-colors ${
                  isCurrent(to, isActive) ? 'bg-white text-brand-900 shadow-lift' : 'text-brand-100 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="relative p-3">
          <AccountMenu
            user={user}
            placement="bottom-full left-0 mb-2"
            onChangePassword={() => setPasswordOpen(true)}
            buttonClass="flex w-full items-center gap-3 rounded-xl bg-brand-900 p-2.5 text-left ring-1 ring-white/10 transition-colors hover:bg-brand-800"
          >
            <Avatar name={user.name} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-white">{user.name}</span>
              <span className="block text-[13px] text-brand-200">{user.role}</span>
            </span>
            <FiChevronUp className="h-4 w-4 shrink-0 text-brand-200" aria-hidden="true" />
          </AccountMenu>
        </div>
      </aside>

      <header className="sticky top-0 z-40 flex h-14 items-center justify-between bg-brand-950 px-4 lg:hidden">
        <Link to="/dashboard" aria-label="Neuro Nest home">
          <Logo light />
        </Link>
        <AccountMenu user={user} placement="right-0 top-full mt-2" onChangePassword={() => setPasswordOpen(true)} buttonClass="flex rounded-full p-1">
          <Avatar name={user.name} size="sm" />
        </AccountMenu>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Main">
        {links.map(({ to, label, short, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${isCurrent(to, isActive) ? 'text-brand-700' : 'text-stone-500'}`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`flex h-7 w-12 items-center justify-center rounded-full ${isCurrent(to, isActive) ? 'bg-brand-100' : ''}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                {short || label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <ChangePasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} />
    </>
  );
}

export default Navbar;
