import { Link } from 'react-router-dom';
import { FiPhone } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="px-4 pb-6 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-stone-200 pt-6 text-sm text-stone-600 md:flex-row md:items-center md:justify-between">
        <p className="flex items-start gap-2">
          <FiPhone className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
          <span>
            In crisis? Call <a href="tel:14416" className="link">Tele-MANAS 14416</a> or your local emergency number.
          </span>
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <Link to="/UserManual" className="hover:text-stone-900 hover:underline">Help</Link>
          <Link to="/UserManual#contact" className="hover:text-stone-900 hover:underline">Contact</Link>
          <span>&copy; {new Date().getFullYear()} Neuro Nest</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
