import type { ReactNode } from "react";

import { Link } from "react-router-dom";



type AuthFormCardProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Wider card (e.g. profile + address). */
  wide?: boolean;
};

export const AuthFormCard = ({ title, subtitle, children, footer, wide }: AuthFormCardProps) => {
  return (
    <main
      className={`mx-auto w-full min-w-0 flex-1 px-4 py-8 sm:py-12 ${wide ? "max-w-2xl" : "max-w-md"}`}
    >

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

        <h1 className="text-center font-sans text-2xl font-bold tracking-tight text-slate-900">{title}</h1>

        {subtitle ? <p className="mt-2 text-center text-sm text-slate-600">{subtitle}</p> : null}

        <div className="mt-8">{children}</div>

        {footer ? <div className="mt-6 border-t border-slate-100 pt-6 text-center text-sm text-slate-600">{footer}</div> : null}

      </div>

      <p className="mt-6 text-center text-sm text-slate-500">

        <Link to="/" className="font-medium text-brand-800 hover:underline">

          ← Back to home

        </Link>

      </p>

    </main>

  );

};


