import { Link } from 'react-router-dom';
import { FiX } from 'react-icons/fi';

const FailurePage = () => {
  return (
    <div className="page-narrow flex justify-center pt-6">
      <div className="card w-full max-w-md p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <FiX className="h-7 w-7" />
        </span>
        <h1 className="mt-4 font-display text-3xl font-normal tracking-normal">Payment didn&apos;t go through</h1>
        <p className="mt-2 text-stone-600">
          You haven&apos;t been charged and no session was booked. You can try again whenever you&apos;re ready.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link className="btn-primary" to="/sessions">Try again</Link>
          <Link className="btn-secondary" to="/dashboard">Back to home</Link>
        </div>
      </div>
    </div>
  );
};

export default FailurePage;
